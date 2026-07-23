import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { NotificationType } from '@prisma/client';
import { NOTIFICATION_DEFAULT_ENABLED } from '@wei/contracts';

// Owns Notification, NotificationPreference (Volume 1.1 §16, Volume 4 §7). In-app delivery only
// — `send()` just inserts a row; there's no push/email/SMS provider wired up yet (Volume 3 §8
// backlog, same as the Risk Engine sweep and Trust Ledger snapshot needing a scheduler/worker).
//
// The nine notification types are closed — Volume 4 §7 requires every type to trace back to
// @wei/contracts' NOTIFICATION_TYPES. This service's `send()` signature only accepts the Prisma
// `NotificationType` enum (which mirrors that list exactly), so there is no way to send an
// arbitrary ad-hoc notification type without first adding it to the shared contract.
@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  // Respects the recipient's preference (falling back to NOTIFICATION_DEFAULT_ENABLED) before
  // writing anything — an opted-out notification is silently skipped, not created-then-hidden.
  async send(input: { accountId: string; type: NotificationType; title: string; body: string; data?: Record<string, unknown> }) {
    const enabled = await this.isEnabled(input.accountId, input.type);
    if (!enabled) return null;

    return this.prisma.notification.create({
      data: {
        accountId: input.accountId,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data as any,
      },
    });
  }

  // Fan-out helper for mechanics that notify many accounts at once (e.g. every supporter of a
  // case). Each recipient's own preference is still checked individually inside `send()` — this
  // just saves call sites from writing the loop themselves.
  async sendToMany(accountIds: string[], input: { type: NotificationType; title: string; body: string; data?: Record<string, unknown> }) {
    const uniqueIds = [...new Set(accountIds)];
    await Promise.all(uniqueIds.map((accountId) => this.send({ accountId, ...input })));
  }

  async list(accountId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({
      where: { accountId, ...(unreadOnly ? { readAt: null } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async markRead(accountId: string, notificationId: string) {
    // Scoped to accountId in the WHERE clause, not just the id — updateMany rather than update
    // so one account can never mark another account's notification read via a guessed id.
    await this.prisma.notification.updateMany({
      where: { id: notificationId, accountId },
      data: { readAt: new Date() },
    });
  }

  async getPreferences(accountId: string): Promise<Record<NotificationType, boolean>> {
    const overrides = await this.prisma.notificationPreference.findMany({ where: { accountId } });
    const overrideMap = new Map(overrides.map((o) => [o.type, o.enabled]));

    const result = {} as Record<NotificationType, boolean>;
    for (const type of Object.keys(NOTIFICATION_DEFAULT_ENABLED) as NotificationType[]) {
      result[type] = overrideMap.get(type) ?? NOTIFICATION_DEFAULT_ENABLED[type];
    }
    return result;
  }

  async setPreference(accountId: string, type: NotificationType, enabled: boolean) {
    await this.prisma.notificationPreference.upsert({
      where: { accountId_type: { accountId, type } },
      create: { accountId, type, enabled },
      update: { enabled },
    });
  }

  private async isEnabled(accountId: string, type: NotificationType): Promise<boolean> {
    const override = await this.prisma.notificationPreference.findUnique({
      where: { accountId_type: { accountId, type } },
    });
    return override?.enabled ?? NOTIFICATION_DEFAULT_ENABLED[type];
  }
}
