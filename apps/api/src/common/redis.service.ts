import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

// Single Redis connection shared by IdempotencyService and EventBusService's stream publish.
// Redis is NOT a source of truth anywhere in WEI — Postgres (domain_events, unique constraints)
// always is — so every consumer of this service must degrade gracefully (log and continue) on a
// connection failure rather than fail the request. Lazy-connects so a missing Redis in local dev
// doesn't crash boot; it only breaks the two use cases that need it (idempotency locks, event
// fan-out), not the whole API.
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;

  getClient(): Redis {
    if (!this.client) {
      this.client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        retryStrategy: () => null, // don't retry-storm; callers must handle a rejected promise
      });
      this.client.on('error', (err) => this.logger.warn(`Redis error (degrading gracefully): ${err.message}`));
    }
    return this.client;
  }

  async onModuleDestroy() {
    await this.client?.quit().catch(() => undefined);
  }
}
