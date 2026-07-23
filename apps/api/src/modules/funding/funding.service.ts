import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ContributionTargetType, VisibilityChoice } from '@prisma/client';
import { KorapayProvider } from './providers/korapay.provider';

const PRISMA_UNIQUE_CONSTRAINT_VIOLATION = 'P2002';

// Milestone Celebrations (Volume 1.1 §16) — "completion-bias is one of the strongest,
// best-documented drivers of crowdfunding behavior." Fixed set, ascending; a contribution can
// cross more than one in a single jump (e.g. 40% -> 95%), and all newly-crossed milestones fire.
const MILESTONE_PERCENTAGES = [50, 75, 90, 100] as const;

// Owns Contribution, ProcessorSubAccount, Payout (Volume 3 §2 "Funding & Payments"). This is the
// module boundary where "the platform never custodies user funds" (Volume 0 §12) is enforced in
// code: nothing here ever writes to a WEI-held balance, because no such table exists — every
// amount is either a Contribution record (a fact about a completed processor transaction) or a
// Payout record (a fact about money the processor already moved to its destination).
//
// Do not call Korapay directly from CasesService or any other module; route through here so
// there is one place that touches the processor.
@Injectable()
export class FundingService {
  private readonly logger = new Logger(FundingService.name);
  private readonly korapay = new KorapayProvider();

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
    private readonly notifications: NotificationsService,
  ) {}

  // Starts a donor-facing checkout for a case/category-fund/coop-pool/auction contribution.
  // `reference` is generated here and is what both Korapay's checkout and the eventual webhook
  // carry back — it becomes Contribution.processorTransactionRef, so it must be unique per
  // attempt (a retried/abandoned checkout should get a fresh reference, not reuse a stale one).
  async initializeContribution(input: {
    targetType: ContributionTargetType;
    targetId: string;
    caseId?: string;
    amount: number;
    email: string;
  }) {
    const reference = `wei_${input.targetType}_${input.targetId}_${Date.now()}`;
    const result = await this.korapay.initializeTransaction({
      amount: input.amount,
      reference,
      email: input.email,
      webhookUrl: process.env.KORAPAY_WEBHOOK_URL,
      metadata: { targetType: input.targetType, targetId: input.targetId },
    });
    return { checkoutUrl: result.checkoutUrl, reference: result.providerReference };
  }

  // Verifies the Korapay webhook signature before touching anything — never trust an unverified
  // webhook body. Called from POST /webhooks/korapay (funding.controller.ts).
  verifyWebhook(input: { payload: Buffer | string | Record<string, unknown>; signature?: string | string[] }): boolean {
    const secret = process.env.KORAPAY_WEBHOOK_SECRET;
    if (!secret) {
      this.logger.error('KORAPAY_WEBHOOK_SECRET is not set — refusing to trust any webhook');
      return false;
    }
    return this.korapay.verifyWebhookSignature({ ...input, secret });
  }

  // Called from the Korapay webhook handler once a transaction is confirmed — never called
  // speculatively before the processor confirms money moved. Idempotent: a duplicate webhook
  // delivery for the same processorTransactionRef (Korapay retries on a non-2xx response, or the
  // event genuinely fires twice) hits the unique constraint on that column and this returns the
  // existing Contribution instead of double-crediting the case — same guarantee VIDZI's
  // idempotency-key-per-ledger-row pattern gives, implemented here as a DB unique constraint
  // rather than an application-level check, since a constraint can't be raced past.
  async recordContribution(input: {
    contributorAccountId?: string;
    targetType: ContributionTargetType;
    targetId: string;
    caseId?: string;
    amount: number;
    visibilityChoice: VisibilityChoice;
    processorTransactionRef: string;
  }) {
    let contribution;
    try {
      contribution = await this.prisma.contribution.create({ data: input });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === PRISMA_UNIQUE_CONSTRAINT_VIOLATION) {
        this.logger.warn(`Duplicate webhook for ${input.processorTransactionRef} — returning existing contribution`);
        return this.prisma.contribution.findUniqueOrThrow({
          where: { processorTransactionRef: input.processorTransactionRef },
        });
      }
      throw err;
    }

    if (input.targetType === 'case' && input.caseId) {
      await this.prisma.case.update({
        where: { id: input.caseId },
        data: { raisedAmount: { increment: input.amount } },
      });
      await this.maybeCelebrateMilestones(input.caseId);
    }

    await this.events.append({
      type: 'ContributionMade',
      aggregateType: input.targetType === 'case' ? 'Case' : input.targetType,
      aggregateId: input.targetId,
      payload: { contributionId: contribution.id, amount: input.amount },
    });

    return contribution;
  }

  async recordPayout(input: {
    fromSubAccountId: string;
    toType: 'institution' | 'marketplace_partner' | 'recipient_bank';
    toRef: string;
    amount: number;
    auditRef: string;
    // Set when toType = recipient_bank — links this payout back to the Case it fulfilled, which
    // is what lets the Risk Engine's shared-payout-destination detector (Volume 1.2 §2) group by
    // account. Leave undefined for institution/marketplace_partner payouts.
    caseId?: string;
  }) {
    const payout = await this.prisma.payout.create({
      data: { ...input, toType: input.toType as any },
    });

    await this.events.append({
      type: 'PayoutExecuted',
      aggregateType: 'Payout',
      aggregateId: payout.id,
      payload: { toType: input.toType, amount: input.amount },
    });

    return payout;
  }

  // Reads the case fresh (post-increment) rather than threading before/after amounts through the
  // call site — a small extra query, but it means this method is self-contained and safe to call
  // from anywhere that just changed raisedAmount, not just this one call site.
  private async maybeCelebrateMilestones(caseId: string) {
    const c = await this.prisma.case.findUniqueOrThrow({
      where: { id: caseId },
      select: { goalAmount: true, raisedAmount: true, milestonesFired: true, accountId: true },
    });
    if (Number(c.goalAmount) <= 0) return;

    const pct = (Number(c.raisedAmount) / Number(c.goalAmount)) * 100;
    const newlyCrossed = MILESTONE_PERCENTAGES.filter((m) => pct >= m && !c.milestonesFired.includes(m));
    if (newlyCrossed.length === 0) return;

    await this.prisma.case.update({
      where: { id: caseId },
      data: { milestonesFired: { push: newlyCrossed } },
    });

    const supporterIds = await this.prisma.contribution.findMany({
      where: { caseId, contributorAccountId: { not: null } },
      distinct: ['contributorAccountId'],
      select: { contributorAccountId: true },
    });
    const recipients = [...new Set([c.accountId, ...supporterIds.map((s) => s.contributorAccountId!)])];

    for (const milestone of newlyCrossed) {
      await this.notifications.sendToMany(recipients, {
        type: 'milestone_celebration',
        title: milestone >= 100 ? 'Fully funded!' : `${milestone}% funded`,
        body: milestone >= 100 ? 'This case just reached its full funding goal.' : `This case just crossed ${milestone}% of its funding goal.`,
        data: { caseId, milestonePct: milestone },
      });
    }
  }
}
