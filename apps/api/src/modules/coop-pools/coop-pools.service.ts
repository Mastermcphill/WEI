import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService, DomainEventType } from '../../common/events/event-bus.service';
import { CoopMembershipStatus } from '@prisma/client';

// Owns CoopPool, CoopMembership, CoopCompletionRecord (Volume 3 §2, Volume 1 §17). This is a
// Phase 4 lane (Volume 5 §4) — the schema exists now, but this module has no controller wired to
// the public API yet; that happens when the lane's `is_released` flag is turned on.
//
// Transition guard adapted from a prior project's escrow state machine (order_state_escrow.py's
// ALLOWED_HOLD_TRANSITIONS pattern) — same idea, applied to CoopMembership instead of an escrow
// hold: an explicit table of legal state moves, validated before every write, with same-state
// transitions treated as an idempotent no-op rather than an error (so a retried webhook/job
// doesn't fail just because the state already reflects it).
const ALLOWED_TRANSITIONS: Record<CoopMembershipStatus, ReadonlySet<CoopMembershipStatus>> = {
  active: new Set<CoopMembershipStatus>(['active', 'eligible_for_item', 'dropped']),
  eligible_for_item: new Set<CoopMembershipStatus>(['eligible_for_item', 'received', 'dropped']),
  received: new Set<CoopMembershipStatus>(['received']), // terminal — a member receives exactly one item (Vol.1 §17)
  dropped: new Set<CoopMembershipStatus>(['dropped', 'standby']), // a dropped member's slot may be backfilled from standby
  standby: new Set<CoopMembershipStatus>(['standby', 'active']), // promoted into an active slot when one opens
};

// The Korapay escrow sub-account question (Volume 3 §5 "confirm with processor before build") is
// the one open integration risk in this module — recordCycleContribution below assumes a
// processor sub-account already exists per pool cycle, which requires that confirmation first.
@Injectable()
export class CoopPoolsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
  ) {}

  // Turn order is set once at pool formation and is immutable thereafter (Vol.1 §17). This is
  // the only place `memberOrderLocked` may transition false -> true.
  async formPool(input: {
    category: string;
    priceTier: string;
    targetCycleLength: number;
    memberAccountIds: string[]; // pre-shuffled or join-order sequence, decided by the caller
  }) {
    const pool = await this.prisma.coopPool.create({
      data: {
        category: input.category,
        priceTier: input.priceTier,
        targetCycleLength: input.targetCycleLength,
        memberOrderLocked: true,
        memberships: {
          create: input.memberAccountIds.map((accountId, i) => ({
            accountId,
            turnPosition: i + 1,
          })),
        },
      },
    });
    return pool;
  }

  // The one place any CoopMembership.status write happens. Validates the transition against
  // ALLOWED_TRANSITIONS, no-ops idempotently on a same-state call, and always emits an event —
  // mirrors the audit guarantee Volume 3 §3 requires for every state change affecting money.
  async transitionMembership(input: {
    membershipId: string;
    to: CoopMembershipStatus;
    eventType: Extract<DomainEventType, 'CoopTurnReached' | 'CoopItemDelivered' | 'AdminActionTaken'>;
    reason: string;
  }) {
    const membership = await this.prisma.coopMembership.findUniqueOrThrow({
      where: { id: input.membershipId },
    });
    const current = membership.status;

    if (current === input.to) {
      return membership; // idempotent no-op — a retried caller isn't an error
    }
    if (!ALLOWED_TRANSITIONS[current].has(input.to)) {
      throw new BadRequestException(`Invalid Co-op membership transition ${current} -> ${input.to}`);
    }

    const updated = await this.prisma.coopMembership.update({
      where: { id: input.membershipId },
      data: { status: input.to },
    });

    await this.events.append({
      type: input.eventType,
      aggregateType: 'CoopMembership',
      aggregateId: input.membershipId,
      payload: { poolId: membership.poolId, from: current, to: input.to, reason: input.reason },
    });

    if (input.to === 'received') {
      await this.recordCompletion(membership.accountId, { onSchedule: true });
    } else if (input.to === 'dropped' && current !== 'standby') {
      await this.promoteNextStandby(membership.poolId);
    }

    return updated;
  }

  // Minimum-paid-in threshold gate (Vol.1 §17) — a member becomes eligible for their item once
  // they've paid a set minimum share (locked band range 60-70%, exact figure configurable per
  // price tier) of its cost. This does not move money; it only flips membership status once the
  // Funding module confirms a Contribution against this membership crossed the threshold.
  async checkThresholdCrossed(membershipId: string, thresholdPct: number) {
    const membership = await this.prisma.coopMembership.findUniqueOrThrow({
      where: { id: membershipId },
    });
    if (Number(membership.paidInPct) < thresholdPct) return membership;

    return this.transitionMembership({
      membershipId,
      to: 'eligible_for_item',
      eventType: 'CoopTurnReached',
      reason: `paid_in_pct ${membership.paidInPct} crossed threshold ${thresholdPct}`,
    });
  }

  // Dropout handling (Vol.1 §17 "Handling dropouts before their turn") — pulls the next standby
  // member into the vacated active slot, keeping the schedule intact for everyone else.
  private async promoteNextStandby(poolId: string) {
    const nextStandby = await this.prisma.coopMembership.findFirst({
      where: { poolId, status: 'standby' },
      orderBy: { createdAt: 'asc' },
    });
    if (!nextStandby) return;

    await this.transitionMembership({
      membershipId: nextStandby.id,
      to: 'active',
      eventType: 'AdminActionTaken',
      reason: 'standby promoted to fill a vacated slot',
    });
  }

  // Admin oversight (Vol.1.1 §11: "Co-op Pool oversight — dropout/standby management, paid-in
  // threshold exceptions, partner fulfillment disputes"). Mirrors VerificationService's
  // listFraudReports/getCampaignWithApplications shape.
  async listPools() {
    return this.prisma.coopPool.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { memberships: true } } },
    });
  }

  async getPoolWithMemberships(poolId: string) {
    return this.prisma.coopPool.findUniqueOrThrow({
      where: { id: poolId },
      include: {
        memberships: {
          orderBy: { turnPosition: 'asc' },
          include: { account: { select: { id: true, displayName: true } } },
        },
      },
    });
  }

  private async recordCompletion(accountId: string, input: { onSchedule: boolean }) {
    await this.prisma.coopCompletionRecord.upsert({
      where: { accountId },
      create: {
        accountId,
        cyclesCompleted: 1,
        onScheduleCount: input.onSchedule ? 1 : 0,
        defaultedCount: input.onSchedule ? 0 : 1,
      },
      update: {
        cyclesCompleted: { increment: 1 },
        onScheduleCount: { increment: input.onSchedule ? 1 : 0 },
        defaultedCount: { increment: input.onSchedule ? 0 : 1 },
      },
    });
  }
}
