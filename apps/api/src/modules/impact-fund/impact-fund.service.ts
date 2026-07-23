import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';

const IMPACT_FUND_SPLIT_RATE = 0.5; // Volume 1.2 §9: 50% of all ad revenue, automatic

// Owns AdRevenueEntry, ImpactFundEntry (Volume 1.2 §9). The Advertising System / Partner
// Campaigns itself (Volume 1.2 §4) isn't built yet — this service is the accounting primitive
// that will sit underneath it: whatever eventually records ad revenue should call
// `recordAdRevenue` rather than writing to AdRevenueEntry directly, so the 50/50 split is never
// forgotten or done inconsistently.
@Injectable()
export class ImpactFundService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
  ) {}

  // Atomic: the AdRevenueEntry and its ImpactFundEntry are created in the same interactive
  // transaction, so it's structurally impossible to record ad revenue without the split
  // happening (Article IV — the Impact Fund is committed the moment ad revenue is recorded, not
  // a later batch job).
  async recordAdRevenue(input: { advertiserRef: string; amount: number; description?: string }) {
    const impactFundAmount = Math.round(input.amount * IMPACT_FUND_SPLIT_RATE * 100) / 100;

    const { revenue, fundEntry } = await this.prisma.$transaction(async (tx) => {
      const revenue = await tx.adRevenueEntry.create({ data: input });
      const fundEntry = await tx.impactFundEntry.create({
        data: { adRevenueEntryId: revenue.id, amount: impactFundAmount },
      });
      return { revenue, fundEntry };
    });

    await this.events.append({
      type: 'AdminActionTaken',
      aggregateType: 'AdRevenueEntry',
      aggregateId: revenue.id,
      payload: { reason: 'ad_revenue_recorded', amount: input.amount, impactFundAmount },
    });

    return { revenue, fundEntry };
  }

  async totalBalance(): Promise<number> {
    const result = await this.prisma.impactFundEntry.aggregate({ _sum: { amount: true } });
    return Number(result._sum.amount ?? 0);
  }
}
