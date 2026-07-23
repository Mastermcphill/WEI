import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EventBusService } from './events/event-bus.service';
import { RedisService } from './redis.service';
import { IdempotencyService } from './idempotency.service';
import { AdminGuard } from '../modules/auth/guards/admin.guard';
import { PinService } from '../modules/auth/pin.service';
import { PinGuard } from '../modules/auth/guards/pin.guard';

// Global: these are the things every module boundary in Volume 3 §1 shares (one DB, one audit
// trail, one idempotency guard, one Redis connection, one admin-access check, one PIN check).
// Everything else stays module-scoped.
@Global()
@Module({
  providers: [PrismaService, EventBusService, RedisService, IdempotencyService, AdminGuard, PinService, PinGuard],
  exports: [PrismaService, EventBusService, RedisService, IdempotencyService, AdminGuard, PinService, PinGuard],
})
export class CommonModule {}
