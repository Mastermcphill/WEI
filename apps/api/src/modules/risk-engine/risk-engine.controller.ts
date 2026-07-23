import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { RiskEngineService } from './risk-engine.service';
import { ResolveFlagDto } from './dto/resolve-flag.dto';
import { RiskFlagStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

// Entirely admin-gated — Risk Engine output is internal, never user-facing directly (Volume 1.2
// §2: "internal, not user-facing"). Nothing here exposes which specific signals fired against
// an implicated account beyond what an admin sees, consistent with Volume 2 Part C's appeals
// rule (affected users get a general reason category, never the raw detection signals).
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('risk-engine')
export class RiskEngineController {
  constructor(private readonly riskEngine: RiskEngineService) {}

  // Intended to be called by a scheduled job once one exists (Volume 3 §8 backlog: no cron
  // worker is wired up yet) — exposed as an admin-triggerable endpoint in the meantime so the
  // detectors are actually exercisable before that infrastructure exists.
  @Post('sweep')
  runSweep() {
    return this.riskEngine.runDetectionSweep();
  }

  @Get('flags')
  listFlags(@Query('status') status?: RiskFlagStatus) {
    return this.riskEngine.listFlags(status);
  }

  @Post('flags/:id/resolve')
  resolveFlag(
    @CurrentAccount() accountId: string,
    @Param('id') flagId: string,
    @Body() dto: ResolveFlagDto,
  ) {
    return this.riskEngine.resolveFlag({
      flagId,
      resolvedByAccountId: accountId,
      outcome: dto.outcome,
      notes: dto.notes,
    });
  }
}
