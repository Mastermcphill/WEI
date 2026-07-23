import { Injectable, ConflictException, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';

const PROCESSING_SENTINEL = 'PROCESSING';
const LOCK_TTL_SECONDS = 60;
const RESULT_TTL_SECONDS = 60 * 60 * 24; // replay window for a completed idempotent call

// Adapted from a prior project's Redis-backed idempotency_guard() pattern (app/core/idempotency.py):
// set a PROCESSING sentinel with NX+TTL before mutating money state; on failure, delete the lock
// so a retry is possible; on success, store the result so a duplicate request (retried webhook,
// double-clicked "donate" button, network-retry) replays the same result instead of re-executing
// the mutation. Every money-mutating endpoint in FundingService should wrap its handler in this.
@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);

  constructor(private readonly redis: RedisService) {}

  // Runs `fn` at most once per `key`. Concurrent/duplicate calls with the same key while `fn` is
  // still running get a 409; calls after `fn` has already succeeded once get the stored result
  // instead of re-running `fn`. If Redis is unreachable, degrades to "always run fn" — Postgres
  // unique constraints (e.g. Contribution.processorTransactionRef) remain the backstop, so this
  // is a performance/UX optimization on top of a real DB-level guarantee, not the only guard.
  async run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const redisKey = `idempotency:${key}`;
    let client;
    try {
      client = this.redis.getClient();
      const existing = await client.get(redisKey);
      if (existing && existing !== PROCESSING_SENTINEL) {
        return JSON.parse(existing) as T;
      }
      if (existing === PROCESSING_SENTINEL) {
        throw new ConflictException('This request is already being processed');
      }
      const acquired = await client.set(redisKey, PROCESSING_SENTINEL, 'EX', LOCK_TTL_SECONDS, 'NX');
      if (!acquired) {
        throw new ConflictException('This request is already being processed');
      }
    } catch (err) {
      if (err instanceof ConflictException) throw err;
      this.logger.warn(`Idempotency lock unavailable, proceeding without it: ${(err as Error).message}`);
      return fn();
    }

    try {
      const result = await fn();
      await client.set(redisKey, JSON.stringify(result), 'EX', RESULT_TTL_SECONDS);
      return result;
    } catch (err) {
      await client.del(redisKey).catch(() => undefined); // allow retry on failure
      throw err;
    }
  }
}
