import { Body, Controller, Get, Param, ParseEnumPipe, Post, Query, UseGuards } from '@nestjs/common';
import { CaseStatus, LaneName } from '@prisma/client';
import { CasesService } from './cases.service';
import { SubmitCaseDto } from './dto/submit-case.dto';
import { PostCaseUpdateDto } from './dto/post-update.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PinGuard } from '../auth/guards/pin.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@Controller('cases')
export class CasesController {
  constructor(private readonly cases: CasesService) {}

  // "Posting requests" is PIN-gated (Volume 1.2 §1) — requires the x-wei-pin header, not just
  // a valid session, before a new case enters the platform.
  @UseGuards(JwtAuthGuard, PinGuard)
  @Post()
  submit(@CurrentAccount() accountId: string, @Body() dto: SubmitCaseDto) {
    return this.cases.submitCase({ accountId, ...dto });
  }

  // Admin verification queue (Volume 1.1 §11) — MUST be declared before `:id` below, since Nest
  // matches routes in declaration order and `/cases/admin` would otherwise be swallowed by the
  // `:id` route with id="admin".
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('admin')
  adminList(@Query('status') status?: CaseStatus) {
    return this.cases.adminListCases(status);
  }

  // Category browse view — Volume 1 §4. No free-text/global search parameter exists here on
  // purpose; :lane is the only scope. Public, no auth required.
  @Get('lane/:lane')
  listByLane(@Param('lane', new ParseEnumPipe(LaneName)) lane: LaneName) {
    return this.cases.listOpenCasesByLane(lane);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.cases.getCaseDetail(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/updates')
  postUpdate(
    @CurrentAccount() accountId: string,
    @Param('id') caseId: string,
    @Body() dto: PostCaseUpdateDto,
  ) {
    return this.cases.postUpdate({ caseId, accountId, ...dto });
  }
}
