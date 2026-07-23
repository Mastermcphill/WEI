import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { VerificationTier, CaseStatus, FraudReportStatus } from '@prisma/client';

// Owns Institution, VerificationRecord, FraudReport, Appeal (Volume 3 §2 "Verification &
// Institutions"). Implements Volume 2 Parts A & C. AI assistance (Volume 6) plugs in as an
// optional pre-check ahead of `decide()` — it never calls `decide()` itself (Vol.6 §1: no case
// is auto-approved or auto-rejected by a model).
@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
  ) {}

  async decide(input: {
    caseId: string;
    tier: VerificationTier;
    verifierAccountId?: string;
    decision: 'approved' | 'rejected' | 'needs_more_info';
    reasoning: string;
    conflictOfInterestCheckPassed: boolean;
  }) {
    // Hard block — Volume 2 Part A T3 guardrail: no verifier may verify a case they could
    // benefit from. Enforced here, not just in UI copy.
    if (input.tier === VerificationTier.T3_community && !input.conflictOfInterestCheckPassed) {
      throw new ForbiddenException('Conflict of interest check failed — verification blocked');
    }

    const record = await this.prisma.verificationRecord.create({
      data: {
        caseId: input.caseId,
        tier: input.tier,
        verifierAccountId: input.verifierAccountId,
        decision: input.decision,
        reasoning: input.reasoning,
        conflictOfInterestCheckPassed: input.conflictOfInterestCheckPassed,
      },
    });

    if (input.decision === 'approved') {
      await this.prisma.case.update({
        where: { id: input.caseId },
        data: { status: CaseStatus.verified },
      });
      await this.events.append({
        type: 'CaseVerified',
        aggregateType: 'Case',
        aggregateId: input.caseId,
        payload: { tier: input.tier, verificationRecordId: record.id },
      });
    }

    return record;
  }

  async fileFraudReport(input: { caseId: string; reportedBy: string; reason: string }) {
    const report = await this.prisma.fraudReport.create({ data: { ...input, status: 'open' } });
    await this.events.append({
      type: 'FraudReportOpened',
      aggregateType: 'Case',
      aggregateId: input.caseId,
      payload: { fraudReportId: report.id },
    });
    return report;
  }

  // Admin fraud-report queue (Volume 1.1 §11) — defaults to open+reviewing, the actual triage
  // queue; pass a status to see confirmed/dismissed history instead.
  async listFraudReports(status?: FraudReportStatus) {
    return this.prisma.fraudReport.findMany({
      where: status ? { status } : { status: { in: [FraudReportStatus.open, FraudReportStatus.reviewing] } },
      orderBy: { createdAt: 'asc' },
      include: {
        case: { select: { id: true, storySituation: true, account: { select: { id: true, displayName: true } } } },
      },
    });
  }

  // Triage a fraud report (Volume 2 Part C) — the step that was missing between "reported" and
  // "appealed": a human reviewer confirms or dismisses, which is what `decideAppeal` below then
  // checks against ("a different reviewer than the one who decided"). Confirming a report
  // fraud-flags the case, which removes it from Category Fund eligibility
  // (CasesService.passesEligibilityGate checks for open/reviewing fraud reports, but a
  // *confirmed* one should hard-stop the case, not just leave it in review).
  async reviewFraudReport(input: {
    fraudReportId: string;
    reviewerId: string;
    decision: 'confirmed' | 'dismissed';
    reasoning: string;
  }) {
    const report = await this.prisma.fraudReport.update({
      where: { id: input.fraudReportId },
      data: {
        status: input.decision as FraudReportStatus,
        reviewerId: input.reviewerId,
        decisionReasoning: input.reasoning,
        decidedAt: new Date(),
      },
    });

    if (input.decision === 'confirmed') {
      await this.prisma.case.update({
        where: { id: report.caseId },
        data: { status: CaseStatus.fraud_flagged },
      });
      await this.events.append({
        type: 'FraudConfirmed',
        aggregateType: 'Case',
        aggregateId: report.caseId,
        payload: { fraudReportId: report.id },
      });
    }

    return report;
  }

  // Appeal reviewer MUST differ from the original decision's reviewer — Volume 2 Part C, locked.
  async decideAppeal(input: {
    fraudReportId: string;
    reviewerId: string;
    outcome: 'upheld' | 'overturned';
  }) {
    const report = await this.prisma.fraudReport.findUniqueOrThrow({
      where: { id: input.fraudReportId },
    });
    if (report.reviewerId === input.reviewerId) {
      throw new ForbiddenException('Appeal reviewer must differ from the original decision reviewer');
    }

    const appeal = await this.prisma.appeal.create({
      data: {
        subjectType: 'case',
        subjectId: report.caseId,
        originalDecisionId: report.id,
        fraudReportId: report.id,
        reviewerId: input.reviewerId,
        outcome: input.outcome,
        decidedAt: new Date(),
      },
    });

    // Overturning an appeal reverses the fraud flag — the case returns to `verified` rather than
    // staying `fraud_flagged`, and (per Volume 2 Part C) any reputation penalty tied to the
    // original decision is reversible on appeal. Reputation reversal itself isn't wired yet
    // (ReputationEvent.reversedAt exists in the schema for this — see apps/api README).
    if (input.outcome === 'overturned') {
      await this.prisma.case.update({
        where: { id: report.caseId },
        data: { status: CaseStatus.verified },
      });
    }

    await this.events.append({
      type: 'AppealDecided',
      aggregateType: 'FraudReport',
      aggregateId: report.id,
      payload: { outcome: input.outcome, appealId: appeal.id },
    });

    return appeal;
  }
}
