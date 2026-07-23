import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import {
  OpportunityApplicationStatus,
  OpportunityCampaignStatus,
  OpportunityCategory,
  SelectionMethod,
} from '@prisma/client';

// Fisher-Yates partial shuffle via crypto.randomInt (not Math.random()) — draws `count` unique
// indices without replacement from [0, poolSize). Article V: every public metric/decision must
// be independently auditable, which starts with using an actual CSPRNG for anything drawn.
function pickRandomIndices(poolSize: number, count: number): number[] {
  const pool = Array.from({ length: poolSize }, (_, i) => i);
  const picked: number[] = [];
  const take = Math.min(count, poolSize);
  for (let i = 0; i < take; i++) {
    const j = randomInt(i, poolSize);
    [pool[i], pool[j]] = [pool[j], pool[i]];
    picked.push(pool[i]);
  }
  return picked;
}

// Owns OpportunityCampaign, OpportunityApplication (Volume 1.2 §8). Replaces the Auctions
// subsection of Volume 1.1 §17 per Decision Register WEI-DEC-0003 — "Applications. Never
// bidding." No bid/amount field exists anywhere in this module; do not add one.
@Injectable()
export class OpportunityHubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
  ) {}

  async createCampaign(input: {
    partnerAccountId: string;
    category: OpportunityCategory;
    title: string;
    description: string;
    selectionMethod: SelectionMethod;
    slotsAvailable: number;
  }) {
    return this.prisma.opportunityCampaign.create({
      data: { ...input, status: OpportunityCampaignStatus.draft },
    });
  }

  async openCampaign(campaignId: string) {
    return this.prisma.opportunityCampaign.update({
      where: { id: campaignId },
      data: { status: OpportunityCampaignStatus.open },
    });
  }

  // Admin oversight — list/detail reads, mirroring VerificationService.listFraudReports's shape.
  async listCampaigns(status?: OpportunityCampaignStatus) {
    return this.prisma.opportunityCampaign.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { applications: true } } },
    });
  }

  async getCampaignWithApplications(campaignId: string) {
    return this.prisma.opportunityCampaign.findUniqueOrThrow({
      where: { id: campaignId },
      include: {
        applications: {
          orderBy: { submittedAt: 'asc' },
          include: { account: { select: { id: true, displayName: true } } },
        },
      },
    });
  }

  // Draw-ceremony entrypoint for the admin UI — generates the random indices server-side (via
  // Node's crypto, not Math.random()) rather than asking the admin UI to supply them, since
  // there's no legitimate reason a caller should ever hand-pick which indices "win." Draws up to
  // `campaign.slotsAvailable` winners without replacement from the eligible pool.
  async runRandomDraw(campaignId: string) {
    const campaign = await this.prisma.opportunityCampaign.findUniqueOrThrow({ where: { id: campaignId } });
    if (campaign.selectionMethod !== SelectionMethod.random_draw) {
      throw new BadRequestException('This campaign is not a Random Draw campaign');
    }

    const eligibleCount = await this.prisma.opportunityApplication.count({
      where: { campaignId, status: OpportunityApplicationStatus.submitted, hasNonMonetaryEligibilityPath: true },
    });

    const randomIndices = pickRandomIndices(eligibleCount, campaign.slotsAvailable);
    return this.selectRandomDrawWinners(campaignId, randomIndices);
  }

  // Eligibility snapshot, computed once at application time (Volume 1.2 §8 schema comment) —
  // never re-derived later. This is the ONLY place `hasNonMonetaryEligibilityPath` is set.
  //
  // WEI-DEC-0003 / Article IX guardrail, LOCKED: for a `random_draw` campaign specifically, an
  // application is only eligible if at least one genuine non-monetary signal is present — Co-op
  // Pool participation may be recorded (coopPoolParticipationScore) but must never be able to
  // satisfy this check on its own. For every other selection method, eligibility can be broader
  // (the guardrail exists because chance + money is what Article IX bans, not eligibility itself).
  async apply(input: {
    campaignId: string;
    accountId: string;
    nonMonetaryEligibilityReasons: string[]; // e.g. ['volunteering', 'account_tenure', 'referral', 'completed_helper_case']
    coopPoolParticipationScore?: number;
  }) {
    const campaign = await this.prisma.opportunityCampaign.findUniqueOrThrow({
      where: { id: input.campaignId },
    });
    if (campaign.status !== OpportunityCampaignStatus.open) {
      throw new BadRequestException('This campaign is not currently accepting applications');
    }

    const hasNonMonetaryEligibilityPath = input.nonMonetaryEligibilityReasons.length > 0;

    if (campaign.selectionMethod === SelectionMethod.random_draw && !hasNonMonetaryEligibilityPath) {
      // Hard block, not a soft warning — this is the one rule in this module that must never be
      // bypassable by a future "just this once" admin override (Volume 0 §5a: Article-level
      // rules don't bend to convenience).
      throw new ForbiddenException(
        'Random Draw campaigns require at least one non-monetary eligibility signal (WEI-DEC-0003 / Article IX)',
      );
    }

    return this.prisma.opportunityApplication.create({
      data: {
        campaignId: input.campaignId,
        accountId: input.accountId,
        status: OpportunityApplicationStatus.submitted,
        hasNonMonetaryEligibilityPath,
        nonMonetaryEligibilityReasons: input.nonMonetaryEligibilityReasons,
        coopPoolParticipationScore: input.coopPoolParticipationScore,
      },
    });
  }

  // Random Draw selection — draws only from applications that already passed the guardrail in
  // `apply()`. This does not re-check eligibility (that snapshot is immutable per Volume 1.2 §8's
  // schema comment); it only draws among the already-eligible pool. Uses a caller-supplied random
  // index rather than Math.random()/crypto here, so the actual randomness source (and its
  // auditability — Article V, "every public metric must be independently auditable") is a
  // decision for whoever wires this to a real draw ceremony, not silently baked into this method.
  async selectRandomDrawWinners(campaignId: string, randomIndices: number[]) {
    const campaign = await this.prisma.opportunityCampaign.findUniqueOrThrow({
      where: { id: campaignId },
    });
    if (campaign.selectionMethod !== SelectionMethod.random_draw) {
      throw new BadRequestException('This campaign is not a Random Draw campaign');
    }

    const eligible = await this.prisma.opportunityApplication.findMany({
      where: {
        campaignId,
        status: OpportunityApplicationStatus.submitted,
        hasNonMonetaryEligibilityPath: true, // redundant with apply()'s guard, but the query
        // itself refuses to select a non-compliant row even if one somehow got inserted another way
      },
      orderBy: { submittedAt: 'asc' },
    });

    const winners = randomIndices
      .filter((i) => i >= 0 && i < eligible.length)
      .map((i) => eligible[i]);

    await this.prisma.$transaction(
      winners.map((w) =>
        this.prisma.opportunityApplication.update({
          where: { id: w.id },
          data: { status: OpportunityApplicationStatus.selected, decidedAt: new Date() },
        }),
      ),
    );

    for (const w of winners) {
      await this.events.append({
        type: 'AdminActionTaken',
        aggregateType: 'OpportunityApplication',
        aggregateId: w.id,
        payload: { campaignId, method: 'random_draw', reason: 'selected' },
      });
    }

    await this.prisma.opportunityCampaign.update({
      where: { id: campaignId },
      data: { status: OpportunityCampaignStatus.closed },
    });

    return winners;
  }
}
