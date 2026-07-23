import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { FraudReportStatus } from '@prisma/client';
import { VerificationService } from './verification.service';
import { DecideVerificationDto } from './dto/decide-verification.dto';
import { FileFraudReportDto } from './dto/file-fraud-report.dto';
import { DecideAppealDto } from './dto/decide-appeal.dto';
import { ReviewFraudReportDto } from './dto/review-fraud-report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@Controller()
export class VerificationController {
  constructor(private readonly verification: VerificationService) {}

  // Any authenticated user may report a case (Volume 1 §6 "Report" action row) — this is
  // deliberately NOT admin-gated; verifying/dismissing the report is (see below).
  @UseGuards(JwtAuthGuard)
  @Post('cases/:caseId/fraud-reports')
  fileFraudReport(
    @CurrentAccount() accountId: string,
    @Param('caseId') caseId: string,
    @Body() dto: FileFraudReportDto,
  ) {
    return this.verification.fileFraudReport({ caseId, reportedBy: accountId, reason: dto.reason });
  }

  // Verification decision — Volume 2 Part A. Admin-only: no case is auto-approved by a model
  // (Volume 6 §1), and only a human verifier reaches this endpoint.
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('verification/cases/:caseId/decide')
  decide(
    @CurrentAccount() accountId: string,
    @Param('caseId') caseId: string,
    @Body() dto: DecideVerificationDto,
  ) {
    return this.verification.decide({ caseId, verifierAccountId: accountId, ...dto });
  }

  // Admin fraud-report queue (Volume 1.1 §11).
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('verification/fraud-reports')
  listFraudReports(@Query('status') status?: FraudReportStatus) {
    return this.verification.listFraudReports(status);
  }

  // Fraud report triage — Volume 2 Part C. Confirming fraud-flags the case; the reviewer here is
  // "the one who decided," which decideAppeal below then requires a *different* reviewer from.
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('verification/fraud-reports/:fraudReportId/review')
  reviewFraudReport(
    @CurrentAccount() accountId: string,
    @Param('fraudReportId') fraudReportId: string,
    @Body() dto: ReviewFraudReportDto,
  ) {
    return this.verification.reviewFraudReport({ fraudReportId, reviewerId: accountId, ...dto });
  }

  // Appeal decision — Volume 2 Part C. Reviewer must differ from the original decision's
  // reviewer; VerificationService enforces that, this endpoint just supplies the caller's id.
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('verification/fraud-reports/:fraudReportId/appeal')
  decideAppeal(
    @CurrentAccount() accountId: string,
    @Param('fraudReportId') fraudReportId: string,
    @Body() dto: DecideAppealDto,
  ) {
    return this.verification.decideAppeal({ fraudReportId, reviewerId: accountId, outcome: dto.outcome });
  }
}
