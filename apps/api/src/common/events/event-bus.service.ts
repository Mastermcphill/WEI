import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis.service';

// Canonical event names, Volume 3 §3 (non-exhaustive — extend as modules need new events, but
// every addition should map to a real state change that affects trust, money, or visibility).
export type DomainEventType =
  | 'CaseSubmitted'
  | 'CaseVerified'
  | 'CaseFundingOpened'
  | 'CaseFunded'
  | 'CaseClosed'
  | 'ContributionMade'
  | 'PayoutExecuted'
  | 'FraudReportOpened'
  | 'FraudConfirmed'
  | 'AppealDecided'
  | 'ReputationChanged'
  | 'CoopTurnReached'
  | 'CoopItemDelivered'
  | 'DiscoverabilityChanged'
  | 'LeaderboardRankChanged'
  | 'AdminActionTaken';

export interface AppendEventInput {
  type: DomainEventType;
  aggregateType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
}

const STREAM_KEY = 'wei:domain-events';

// Every module writes through this service instead of touching `domain_events` directly, so
// there is exactly one code path that produces the audit trail Volume 2/3 rely on. Postgres is
// the durable, queryable source of truth — the DB insert below is what every audit/compliance
// claim in WEI_FOUNDATION rests on, and it always happens, unconditionally.
//
// The Redis Streams publish (event shape adapted from a prior project's DomainEvent<TPayload>
// convention: id/type/aggregateId/aggregateType/occurredAt/payload) is a best-effort real-time
// fan-out signal for async consumers (notifications, Trust Ledger projection, reputation
// recalculation — none of which exist yet, Vol.3 §8) — it degrades silently on failure and is
// NEVER read back as a source of truth. A consumer that needs guaranteed delivery must replay
// from `domain_events`, not trust the stream alone.
@Injectable()
export class EventBusService {
  private readonly logger = new Logger(EventBusService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async append(event: AppendEventInput): Promise<void> {
    const record = await this.prisma.domainEvent.create({
      data: {
        type: event.type,
        aggregateType: event.aggregateType,
        aggregateId: event.aggregateId,
        payload: event.payload as any,
      },
    });

    try {
      await this.redis.getClient().xadd(
        STREAM_KEY,
        '*',
        'id', record.id,
        'type', event.type,
        'aggregateType', event.aggregateType,
        'aggregateId', event.aggregateId,
        'occurredAt', record.occurredAt.toISOString(),
        'payload', JSON.stringify(event.payload),
      );
    } catch (err) {
      this.logger.warn(`Redis Streams publish failed for event ${record.id} (DB write already succeeded): ${(err as Error).message}`);
    }
  }
}
