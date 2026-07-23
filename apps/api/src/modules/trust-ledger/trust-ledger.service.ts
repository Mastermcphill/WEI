import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ImpactFundService } from '../impact-fund/impact-fund.service';

// Owns TrustLedgerSnapshot (Volume 3 §2). Snapshots are projections of the event stream,
// computed nightly, NEVER hand-edited (Volume 0 §10) — there is deliberately no `update` method
// on this service, only `computeAndPersistSnapshot`, intended to run from a scheduled worker.
@Injectable()
export class TrustLedgerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly impactFund: ImpactFundService,
  ) {}

  async computeAndPersistSnapshot(period: Date) {
    const [totalMembers, activeSeekersCount, verifiedNgoCount, impactFundBalance, adRevenueSum] = await Promise.all([
      this.prisma.account.count(),
      this.prisma.case.count({ where: { status: { in: ['pending_verification', 'verified', 'funding_open'] } } }),
      this.prisma.account.count({ where: { accountType: 'ngo', identityVerificationStatus: 'verified' } }),
      this.impactFund.totalBalance(),
      this.prisma.adRevenueEntry.aggregate({ _sum: { amount: true } }),
    ]);

    // fundedThisPeriod / casesResolvedCumulative / allocationBreakdown still require aggregating
    // Contribution/Payout tables period-over-period — stubbed at 0/empty until a real
    // period-scoped aggregation query is written (this needs a date-range filter design
    // decision: calendar month vs. rolling 30 days, not just a missing query).
    return this.prisma.trustLedgerSnapshot.create({
      data: {
        period,
        totalMembers,
        activeSeekersCount,
        verifiedNgoCount,
        fundedThisPeriod: 0,
        casesResolvedCumulative: 0,
        adRevenue: adRevenueSum._sum.amount ?? 0,
        impactFundBalance,
        allocationBreakdown: {},
      },
    });
  }

  async latest() {
    return this.prisma.trustLedgerSnapshot.findFirst({ orderBy: { period: 'desc' } });
  }
}
