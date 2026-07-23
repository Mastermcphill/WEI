import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { RiskFlagStatus, RiskSeverity, RiskSignalType } from '@prisma/client';
import { detectSharedDevice, SHARED_DEVICE_THRESHOLD } from './detectors/shared-device';
import { detectNameSimilarity } from './detectors/name-similarity';
import { detectSharedDateOfBirth, SHARED_DOB_THRESHOLD } from './detectors/shared-date-of-birth';
import {
  detectSharedPayoutDestination,
  SHARED_PAYOUT_DESTINATION_THRESHOLD,
} from './detectors/shared-payout-destination';

const SLA_FIRST_RESPONSE_HOURS = 24; // matches Part D's "Fraud report triage: 24h to first review"
const SLA_RESOLUTION_DAYS = 7; // matches Part D's appeal-decision SLA — no dedicated Risk Engine SLA is locked yet

// Owns RiskFlag (Volume 1.2 §2). THE GOVERNING RULE, restated because it's the one thing this
// module must never violate: signals generate moderation flags, not automatic bans. Nothing in
// this service ever mutates Account.isDiscoverable, Reputation, a Case's status, or any payment
// — it only ever creates/reads/resolves RiskFlag rows. A human (via resolveFlag, admin-gated at
// the controller) makes every real decision.
@Injectable()
export class RiskEngineService {
  private readonly logger = new Logger(RiskEngineService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
  ) {}

  // Runs all four detectors over a bounded recent window (not the entire user base every time —
  // see each private fetch method) and upserts flags. Idempotent: re-running the sweep before an
  // existing flag is resolved does not create a duplicate for the same signal — it's keyed by
  // (type, sorted relatedAccountIds) so a re-sweep is safe to schedule on a cron without spamming
  // the review queue.
  async runDetectionSweep(): Promise<{ created: number; skippedExisting: number }> {
    let created = 0;
    let skippedExisting = 0;

    const [sessions, accountsForNameCheck, accountsForDob, payoutDestinations] = await Promise.all([
      this.fetchRecentDeviceSessions(),
      this.fetchAccountsForNameSimilarity(),
      this.fetchAccountsWithDob(),
      this.fetchRecentPayoutDestinations(),
    ]);

    const sharedDevice = detectSharedDevice(sessions);
    const nameSimilarity = detectNameSimilarity(accountsForNameCheck);
    const sharedDob = detectSharedDateOfBirth(accountsForDob);
    const sharedPayout = detectSharedPayoutDestination(payoutDestinations);

    for (const f of sharedDevice) {
      const result = await this.upsertFlag({
        type: RiskSignalType.shared_device,
        severity: this.severityForClusterSize(f.accountIds.length, SHARED_DEVICE_THRESHOLD),
        relatedAccountIds: f.accountIds,
        details: { deviceId: f.deviceId, sessionCount: f.accountIds.length },
      });
      result ? created++ : skippedExisting++;
    }

    for (const f of nameSimilarity) {
      // Deliberately capped at `low`/`medium` regardless of edit distance — a name-similarity
      // signal alone is too weak to warrant more (see detector file header comment).
      const result = await this.upsertFlag({
        type: RiskSignalType.name_similarity,
        severity: f.editDistance === 0 ? RiskSeverity.medium : RiskSeverity.low,
        relatedAccountIds: f.accountIds,
        details: { displayNames: f.displayNames, editDistance: f.editDistance },
      });
      result ? created++ : skippedExisting++;
    }

    for (const f of sharedDob) {
      const result = await this.upsertFlag({
        type: RiskSignalType.shared_date_of_birth,
        severity: RiskSeverity.low, // weakest signal in isolation — see detector file header comment
        relatedAccountIds: f.accountIds,
        details: { dateOfBirth: f.dateOfBirth },
      });
      result ? created++ : skippedExisting++;
    }

    for (const f of sharedPayout) {
      const result = await this.upsertFlag({
        type: RiskSignalType.shared_payout_destination,
        severity: this.severityForClusterSize(f.accountIds.length, SHARED_PAYOUT_DESTINATION_THRESHOLD),
        relatedAccountIds: f.accountIds,
        details: { payoutDestinationRef: f.toRef },
      });
      result ? created++ : skippedExisting++;
    }

    this.logger.log(`Risk Engine sweep: ${created} new flags, ${skippedExisting} already open/reviewed for the same signal`);
    return { created, skippedExisting };
  }

  // Human review, admin-gated at the controller (AdminGuard). This is the ONLY place a RiskFlag
  // is ever written to after creation — no auto-resolution path exists anywhere.
  async resolveFlag(input: {
    flagId: string;
    resolvedByAccountId: string;
    outcome: 'confirmed' | 'dismissed';
    notes: string;
  }) {
    const flag = await this.prisma.riskFlag.findUniqueOrThrow({ where: { id: input.flagId } });
    if (flag.status === RiskFlagStatus.confirmed || flag.status === RiskFlagStatus.dismissed) {
      throw new BadRequestException('This flag has already been resolved');
    }

    const updated = await this.prisma.riskFlag.update({
      where: { id: input.flagId },
      data: {
        status: input.outcome as RiskFlagStatus,
        resolvedByAccountId: input.resolvedByAccountId,
        resolvedAt: new Date(),
        resolutionNotes: input.notes,
      },
    });

    await this.events.append({
      type: 'AdminActionTaken',
      aggregateType: 'RiskFlag',
      aggregateId: flag.id,
      payload: { outcome: input.outcome, resolvedBy: input.resolvedByAccountId },
    });

    return updated;
  }

  async listFlags(status?: RiskFlagStatus) {
    return this.prisma.riskFlag.findMany({
      where: status ? { status } : { status: RiskFlagStatus.open },
      orderBy: [{ severity: 'desc' }, { createdAt: 'asc' }],
    });
  }

  private severityForClusterSize(size: number, threshold: number): RiskSeverity {
    if (size >= threshold + 3) return RiskSeverity.critical;
    if (size >= threshold + 1) return RiskSeverity.high;
    return RiskSeverity.medium;
  }

  // Signal-specific identity: same type + same set of accounts = same underlying signal, so a
  // re-sweep doesn't create a duplicate flag for something already open or already reviewed.
  private async upsertFlag(input: {
    type: RiskSignalType;
    severity: RiskSeverity;
    relatedAccountIds: string[];
    details: Record<string, unknown>;
  }): Promise<boolean> {
    const sortedIds = [...input.relatedAccountIds].sort();
    const existing = await this.prisma.riskFlag.findFirst({
      where: { type: input.type, relatedAccountIds: { equals: sortedIds } },
    });
    if (existing) return false;

    const now = new Date();
    const flag = await this.prisma.riskFlag.create({
      data: {
        type: input.type,
        severity: input.severity,
        relatedAccountIds: sortedIds,
        details: input.details as any,
        status: RiskFlagStatus.open,
        firstResponseDueAt: new Date(now.getTime() + SLA_FIRST_RESPONSE_HOURS * 3_600_000),
        resolutionDueAt: new Date(now.getTime() + SLA_RESOLUTION_DAYS * 86_400_000),
      },
    });

    await this.events.append({
      type: 'AdminActionTaken',
      aggregateType: 'RiskFlag',
      aggregateId: flag.id,
      payload: { reason: 'risk_flag_created', signalType: input.type, severity: input.severity },
    });

    return true;
  }

  // Scoped fetches — deliberately bounded rather than "every session/account ever," so a sweep
  // stays cheap as the platform grows. 30 days is a placeholder window; revisit once real
  // traffic volume exists (Volume 8 §5 Internal Rule Engine candidate).
  private async fetchRecentDeviceSessions() {
    const since = new Date(Date.now() - 30 * 86_400_000);
    const sessions = await this.prisma.refreshSession.findMany({
      where: { deviceId: { not: null }, createdAt: { gte: since } },
      select: { accountId: true, deviceId: true },
    });
    return sessions.map((s) => ({ accountId: s.accountId, deviceId: s.deviceId! }));
  }

  private async fetchAccountsForNameSimilarity() {
    const since = new Date(Date.now() - 30 * 86_400_000);
    return this.prisma.account.findMany({
      where: { createdAt: { gte: since }, deletedAt: null },
      select: { id: true, displayName: true },
      take: 2000, // pairwise is O(n^2) — a hard cap protects the sweep from a pathological batch size
    }).then((rows) => rows.map((r) => ({ accountId: r.id, displayName: r.displayName })));
  }

  private async fetchAccountsWithDob() {
    const accounts = await this.prisma.account.findMany({
      where: { dateOfBirth: { not: null }, deletedAt: null },
      select: { id: true, dateOfBirth: true },
    });
    return accounts.map((a) => ({ accountId: a.id, dateOfBirth: a.dateOfBirth! }));
  }

  private async fetchRecentPayoutDestinations() {
    const since = new Date(Date.now() - 90 * 86_400_000);
    const payouts = await this.prisma.payout.findMany({
      where: { toType: 'recipient_bank', caseId: { not: null }, executedAt: { gte: since } },
      select: { toRef: true, case: { select: { accountId: true } } },
    });
    return payouts
      .filter((p) => p.case)
      .map((p) => ({ accountId: p.case!.accountId, toRef: p.toRef }));
  }
}
