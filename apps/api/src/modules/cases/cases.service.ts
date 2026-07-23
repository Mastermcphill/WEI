import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CaseStatus, LaneName, VerificationTier } from '@prisma/client';

// Field selection for a case's requester mirrors Volume 1 §12: a help-seeker's display name,
// photo, location, and story are public *for the duration the case is open* — this projection
// does not need is_discoverable/RLS because an open case's discoverability is scoped by the case
// itself (Vol.1 §4 "discoverable inside their category's queue"), not by the account row.
const PUBLIC_REQUESTER_SELECT = {
  id: true,
  displayName: true,
  photoUrl: true,
  generalLocation: true,
} as const;

// Owns Case, FundingLane, CaseUpdate (Volume 3 §2 "Cases & Funding Lanes"). Implements the
// eligibility gate + priority band logic from Volume 2 Part B — band computation lives here,
// never in a model (Volume 6 §1: AI may feed objective inputs, never set the band itself).
@Injectable()
export class CasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
    private readonly notifications: NotificationsService,
  ) {}

  async submitCase(input: {
    accountId: string;
    laneName: LaneName;
    verificationTier: VerificationTier;
    storySituation: string;
    storyNeed: string;
    storyAfter: string;
    storyAboutMe?: string;
    goalAmount: number;
  }) {
    const lane = await this.prisma.fundingLane.findUnique({ where: { name: input.laneName } });
    if (!lane) throw new BadRequestException('Unknown funding lane');
    if (!lane.isReleased) {
      // Launch-sequencing gate (Vol.0 README, Vol.5 §4 phase gating) — schema exists for every
      // lane, but a case cannot enter an unreleased lane's public queue.
      throw new BadRequestException('This lane is not yet released');
    }

    const created = await this.prisma.case.create({
      data: {
        accountId: input.accountId,
        laneId: lane.id,
        status: CaseStatus.pending_verification,
        verificationTier: input.verificationTier,
        storySituation: input.storySituation,
        storyNeed: input.storyNeed,
        storyAfter: input.storyAfter,
        storyAboutMe: input.storyAboutMe,
        goalAmount: input.goalAmount,
      },
    });

    await this.events.append({
      type: 'CaseSubmitted',
      aggregateType: 'Case',
      aggregateId: created.id,
      payload: { laneId: lane.id, verificationTier: input.verificationTier },
    });

    return created;
  }

  // Category browse view (Vol.1 §4: "discoverable inside their category's queue/browse view —
  // not via a general people-search bar"). Only funding_open cases in a released lane are
  // listed — there is deliberately no cross-lane or free-text search parameter on this method;
  // do not add one (Volume 0 §7's "no global search a person" hard rule).
  async listOpenCasesByLane(laneName: LaneName) {
    const lane = await this.prisma.fundingLane.findUnique({ where: { name: laneName } });
    if (!lane || !lane.isReleased) return [];

    return this.prisma.case.findMany({
      where: { laneId: lane.id, status: CaseStatus.funding_open, deletedAt: null },
      orderBy: [{ priorityBand: 'desc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        status: true,
        verificationTier: true,
        storySituation: true,
        storyNeed: true,
        storyAfter: true,
        goalAmount: true,
        raisedAmount: true,
        urgencyFlag: true,
        priorityBand: true,
        createdAt: true,
        account: { select: PUBLIC_REQUESTER_SELECT },
      },
    });
  }

  // Admin verification queue (Volume 1.1 §11 Internal dashboard) — deliberately separate from
  // listOpenCasesByLane: this one is status-scoped (defaults to pending_verification), not
  // lane-scoped, includes soft-deleted-excluded cases regardless of lane release state (a case
  // still needs review even if its lane closes), and is admin-gated at the controller, not
  // public. Not the same "browse" surface Volume 0 §7 protects — this is internal tooling.
  async adminListCases(status: CaseStatus = CaseStatus.pending_verification) {
    return this.prisma.case.findMany({
      where: { status, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        status: true,
        verificationTier: true,
        laneId: true,
        lane: { select: { name: true } },
        storySituation: true,
        storyNeed: true,
        goalAmount: true,
        raisedAmount: true,
        urgencyFlag: true,
        priorityBand: true,
        createdAt: true,
        account: { select: PUBLIC_REQUESTER_SELECT },
      },
    });
  }

  async getCaseDetail(caseId: string) {
    const c = await this.prisma.case.findFirst({
      where: { id: caseId, deletedAt: null },
      select: {
        id: true,
        status: true,
        verificationTier: true,
        storySituation: true,
        storyNeed: true,
        storyAfter: true,
        storyAboutMe: true,
        goalAmount: true,
        raisedAmount: true,
        urgencyFlag: true,
        priorityBand: true,
        createdAt: true,
        account: { select: PUBLIC_REQUESTER_SELECT },
        updates: { orderBy: { postedAt: 'desc' }, select: { id: true, text: true, photoUrl: true, postedAt: true } },
      },
    });
    if (!c) throw new NotFoundException('Case not found');
    return c;
  }

  async postUpdate(input: { caseId: string; accountId: string; text: string; photoUrl?: string }) {
    const c = await this.prisma.case.findUniqueOrThrow({ where: { id: input.caseId } });
    if (c.accountId !== input.accountId) {
      throw new ForbiddenException('Only the case owner can post an update');
    }

    const update = await this.prisma.caseUpdate.create({
      data: { caseId: input.caseId, text: input.text, photoUrl: input.photoUrl },
    });

    // Case Update subscriptions (Volume 1.1 §16) — "the single highest-leverage feature for
    // making the page feel alive." Called synchronously here rather than via an async event-bus
    // consumer, matching how every other cross-module trigger in this codebase works so far
    // (e.g. CoopPoolsService calling recordCompletion inline) — there's no worker process yet
    // for a real fan-out queue (Volume 3 §8 backlog), so this stays a direct call for now.
    const supporterIds = await this.prisma.contribution.findMany({
      where: { caseId: input.caseId, contributorAccountId: { not: null } },
      distinct: ['contributorAccountId'],
      select: { contributorAccountId: true },
    });
    await this.notifications.sendToMany(
      supporterIds.map((s) => s.contributorAccountId!),
      {
        type: 'case_update_posted',
        title: 'New update on a case you supported',
        body: input.text.length > 140 ? `${input.text.slice(0, 137)}...` : input.text,
        data: { caseId: input.caseId, updateId: update.id },
      },
    );

    return update;
  }

  // Eligibility gate — objective, binary (Volume 2 Part B §1). Called before a case is eligible
  // for Category Fund allocation; direct-giving (Path 1) does not go through this at all.
  async passesEligibilityGate(caseId: string): Promise<boolean> {
    const c = await this.prisma.case.findUniqueOrThrow({ where: { id: caseId } });
    const hasOpenFraudFlag = await this.prisma.fraudReport.count({
      where: { caseId, status: { in: ['open', 'reviewing'] } },
    });
    return c.status === CaseStatus.verified && hasOpenFraudFlag === 0;
  }

  // Recomputes the published priority band for a case. Objective inputs only here at launch
  // (verification strength, wait time, urgency, amount-remaining); the community-signal input
  // (Volume 2 Part B §2, capped so it can never outweigh objective factors — locked in Vol.2 v1.0)
  // is layered on top once leaderboard/reputation-weighted voting exists.
  async recomputePriorityBand(caseId: string) {
    const eligible = await this.passesEligibilityGate(caseId);
    if (!eligible) return;

    const c = await this.prisma.case.findUniqueOrThrow({ where: { id: caseId } });
    const waitingDays = (Date.now() - c.createdAt.getTime()) / (1000 * 60 * 60 * 24);

    let band: 'standard' | 'in_review' | 'high' = 'standard';
    if (c.urgencyFlag && waitingDays > 3) band = 'high';
    else if (c.verificationTier === VerificationTier.T1_institution && waitingDays > 7) band = 'high';
    else if (waitingDays > 14) band = 'in_review';

    await this.prisma.case.update({ where: { id: caseId }, data: { priorityBand: band as any } });
  }
}
