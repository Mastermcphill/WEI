import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { NotificationsService } from '../notifications/notifications.service';
import { LaneName, LeaderboardKind } from '@prisma/client';

const CATEGORY_TOP_N = 50;
const RECOGNITION_WALL_TOP_N = 100;
const CIRCLE_TOP_N = 50;

// Owns Leaderboard, LeaderboardEntry (Volume 1.1 §10). A compute* method replaces ALL of a
// leaderboard's entries in one transaction — never a partial update — so a reader never sees a
// mix of stale and fresh ranks. is_discoverable is never touched here; the DB triggers in
// docs/is_discoverable.sql react to the entry inserts/deletes this service performs.
//
// Privacy rule enforced in every category/recognition-wall query below: only Contributions with
// visibilityChoice IN (named, public_champion) from accounts with leaderboardOptIn = true are
// counted. An anonymous donation NEVER contributes to a leaderboard total, even in aggregate —
// Volume 1.1 §8's visibility-preference field is the actual authority on this, not a separate
// leaderboard-specific check that could drift out of sync with it.
@Injectable()
export class LeaderboardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
    private readonly notifications: NotificationsService,
  ) {}

  async computeCategoryLeaderboard(laneName: LaneName, periodStart: Date) {
    const periodEnd = new Date(periodStart);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const lane = await this.prisma.fundingLane.findUniqueOrThrow({ where: { name: laneName } });

    const totals = await this.prisma.contribution.groupBy({
      by: ['contributorAccountId'],
      where: {
        contributorAccountId: { not: null },
        visibilityChoice: { in: ['named', 'public_champion'] },
        createdAt: { gte: periodStart, lt: periodEnd },
        case: { laneId: lane.id },
      },
      _sum: { amount: true },
    });

    const optedIn = await this.prisma.account.findMany({
      where: { id: { in: totals.map((t) => t.contributorAccountId!) }, leaderboardOptIn: true },
      select: { id: true, leaderboardShowAmount: true },
    });
    const optedInMap = new Map(optedIn.map((a) => [a.id, a.leaderboardShowAmount]));

    const ranked = totals
      .filter((t) => optedInMap.has(t.contributorAccountId!))
      .map((t) => ({
        accountId: t.contributorAccountId!,
        totalAmount: Number(t._sum.amount ?? 0),
        displayAmount: optedInMap.get(t.contributorAccountId!)!,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, CATEGORY_TOP_N);

    const leaderboard = await this.getOrCreateLeaderboard(LeaderboardKind.category_monthly, lane.id, periodStart);
    await this.replaceEntries(leaderboard.id, ranked.map((r, i) => ({ ...r, rank: i + 1 })));
    await this.notifyMovement(leaderboard.id, LeaderboardKind.category_monthly, lane.id, periodStart, `the ${laneName} leaderboard`);

    return leaderboard;
  }

  async computeRecognitionWall() {
    const totals = await this.prisma.contribution.groupBy({
      by: ['contributorAccountId'],
      where: {
        contributorAccountId: { not: null },
        visibilityChoice: { in: ['named', 'public_champion'] },
      },
      _sum: { amount: true },
    });

    const optedIn = await this.prisma.account.findMany({
      where: { id: { in: totals.map((t) => t.contributorAccountId!) }, leaderboardOptIn: true },
      select: { id: true, leaderboardShowAmount: true },
    });
    const optedInMap = new Map(optedIn.map((a) => [a.id, a.leaderboardShowAmount]));

    const ranked = totals
      .filter((t) => optedInMap.has(t.contributorAccountId!))
      .map((t) => ({
        accountId: t.contributorAccountId!,
        totalAmount: Number(t._sum.amount ?? 0),
        displayAmount: optedInMap.get(t.contributorAccountId!)!,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, RECOGNITION_WALL_TOP_N);

    const leaderboard = await this.getOrCreateLeaderboard(LeaderboardKind.recognition_wall, null, null);
    await this.replaceEntries(leaderboard.id, ranked.map((r, i) => ({ ...r, rank: i + 1 })));
    await this.notifyMovement(leaderboard.id, LeaderboardKind.recognition_wall, null, null, 'the Recognition Wall');

    return leaderboard;
  }

  // Circle membership is the opt-in (see circles.service.ts) — every current member's
  // contributions in the period count toward the Circle's total regardless of that member's own
  // leaderboardOptIn/visibilityChoice, because the entry only ever exposes the Circle-level sum,
  // never an individual amount attributed by name at the outer ranking.
  async computeCircleLeaderboard(periodStart: Date) {
    const periodEnd = new Date(periodStart);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const circles = await this.prisma.circle.findMany({
      select: { id: true, memberships: { select: { accountId: true } } },
    });

    const ranked: Array<{ circleId: string; totalAmount: number; displayAmount: boolean }> = [];
    for (const circle of circles) {
      const memberIds = circle.memberships.map((m) => m.accountId);
      if (memberIds.length === 0) continue;
      const sum = await this.prisma.contribution.aggregate({
        where: { contributorAccountId: { in: memberIds }, createdAt: { gte: periodStart, lt: periodEnd } },
        _sum: { amount: true },
      });
      const totalAmount = Number(sum._sum.amount ?? 0);
      if (totalAmount > 0) {
        ranked.push({ circleId: circle.id, totalAmount, displayAmount: true }); // circle totals are always shown — no individual amount is exposed
      }
    }
    ranked.sort((a, b) => b.totalAmount - a.totalAmount);
    const top = ranked.slice(0, CIRCLE_TOP_N);

    const leaderboard = await this.getOrCreateLeaderboard(LeaderboardKind.circle_monthly, null, periodStart);
    await this.replaceEntries(
      leaderboard.id,
      top.map((r, i) => ({ circleId: r.circleId, totalAmount: r.totalAmount, displayAmount: r.displayAmount, rank: i + 1 })),
    );

    return leaderboard;
  }

  async getCategoryLeaderboard(laneName: LaneName, periodStart?: Date) {
    const lane = await this.prisma.fundingLane.findUniqueOrThrow({ where: { name: laneName } });
    const period = periodStart ?? this.currentMonthStart();
    return this.getEntries(LeaderboardKind.category_monthly, lane.id, period);
  }

  async getRecognitionWall() {
    return this.getEntries(LeaderboardKind.recognition_wall, null, null);
  }

  async getCircleLeaderboard(periodStart?: Date) {
    const period = periodStart ?? this.currentMonthStart();
    return this.getEntries(LeaderboardKind.circle_monthly, null, period);
  }

  // Opt-out (Volume 1.1 §10: "opting out removes future ranking and re-hides the profile going
  // forward") — flips the account flag and deletes its DIRECT entries (category_monthly,
  // recognition_wall) from currently active leaderboards. Circle-derived discoverability is
  // untouched here; leaving a Circle (circles.service.ts) is the separate action for that.
  async optOut(accountId: string) {
    await this.prisma.account.update({ where: { id: accountId }, data: { leaderboardOptIn: false } });
    await this.prisma.leaderboardEntry.deleteMany({
      where: { accountId, leaderboard: { isActive: true } },
    });
  }

  async setOptIn(accountId: string, optIn: boolean) {
    await this.prisma.account.update({ where: { id: accountId }, data: { leaderboardOptIn: optIn } });
  }

  private async getEntries(kind: LeaderboardKind, laneId: string | null, periodStart: Date | null) {
    const leaderboard = await this.prisma.leaderboard.findFirst({
      where: { kind, laneId, periodStart, isActive: true },
      include: {
        entries: {
          orderBy: { rank: 'asc' },
          include: {
            account: { select: { id: true, displayName: true, photoUrl: true } },
            circle: { select: { id: true, name: true } },
          },
        },
      },
    });
    return leaderboard?.entries ?? [];
  }

  private async getOrCreateLeaderboard(kind: LeaderboardKind, laneId: string | null, periodStart: Date | null) {
    const existing = await this.prisma.leaderboard.findFirst({ where: { kind, laneId, periodStart } });
    if (existing) return existing;
    return this.prisma.leaderboard.create({ data: { kind, laneId, periodStart } });
  }

  private async replaceEntries(
    leaderboardId: string,
    entries: Array<{ accountId?: string; circleId?: string; totalAmount: number; displayAmount: boolean; rank: number }>,
  ) {
    await this.prisma.$transaction([
      this.prisma.leaderboardEntry.deleteMany({ where: { leaderboardId } }),
      ...entries.map((e) =>
        this.prisma.leaderboardEntry.create({
          data: {
            leaderboardId,
            accountId: e.accountId,
            circleId: e.circleId,
            rank: e.rank,
            totalAmount: e.totalAmount,
            displayAmount: e.displayAmount,
          },
        }),
      ),
      this.prisma.leaderboard.update({ where: { id: leaderboardId }, data: { computedAt: new Date() } }),
    ]);
  }

  // Leaderboard movement alerts (Volume 1.1 §16) — compares each newly-computed entry's rank
  // against the same account's rank on the immediately preceding period's leaderboard of the
  // same kind+lane. Fires for both "moved" and "newly entered" (previous = null).
  private async notifyMovement(
    leaderboardId: string,
    kind: LeaderboardKind,
    laneId: string | null,
    periodStart: Date | null,
    label: string,
  ) {
    if (!periodStart) return; // Recognition Wall is all-time — "movement" isn't a meaningful concept for it

    const previousPeriod = new Date(periodStart);
    previousPeriod.setMonth(previousPeriod.getMonth() - 1);
    const previous = await this.prisma.leaderboard.findFirst({
      where: { kind, laneId, periodStart: previousPeriod },
      include: { entries: true },
    });
    const previousRankByAccount = new Map((previous?.entries ?? []).filter((e) => e.accountId).map((e) => [e.accountId!, e.rank]));

    const current = await this.prisma.leaderboardEntry.findMany({ where: { leaderboardId } });
    for (const entry of current) {
      if (!entry.accountId) continue;
      const previousRank = previousRankByAccount.get(entry.accountId);
      if (previousRank === entry.rank) continue; // unchanged — no notification

      await this.notifications.send({
        accountId: entry.accountId,
        type: 'leaderboard_movement',
        title: previousRank === undefined ? `You're on ${label}` : `You moved to #${entry.rank} on ${label}`,
        body: previousRank === undefined
          ? `You entered ${label} at rank #${entry.rank}.`
          : `You moved from #${previousRank} to #${entry.rank} on ${label}.`,
        data: { leaderboardId, rank: entry.rank, previousRank: previousRank ?? null },
      });

      await this.events.append({
        type: 'LeaderboardRankChanged',
        aggregateType: 'Account',
        aggregateId: entry.accountId,
        payload: { leaderboardId, rank: entry.rank, previousRank: previousRank ?? null },
      });
    }
  }

  private currentMonthStart(): Date {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  }
}
