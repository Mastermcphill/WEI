import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { OpportunityCampaignStatus } from '@prisma/client';
import { OpportunityHubService } from './opportunity-hub.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { ApplyToCampaignDto } from './dto/apply.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@Controller('opportunity-hub')
export class OpportunityHubController {
  constructor(private readonly opportunityHub: OpportunityHubService) {}

  // Partner org creates a campaign. No admin-approval workflow wired here yet (unlike Partner
  // Campaigns / Vol.1.2 §4's Create→Review→Approve pipeline) — campaign starts in `draft` and
  // must be explicitly opened, which is a reasonable placeholder gate until that's built.
  @UseGuards(JwtAuthGuard)
  @Post('campaigns')
  createCampaign(@CurrentAccount() accountId: string, @Body() dto: CreateCampaignDto) {
    return this.opportunityHub.createCampaign({ partnerAccountId: accountId, ...dto });
  }

  // Applying counts as "posting requests"-adjacent under Volume 1.2 §1's PIN list in spirit, but
  // isn't named explicitly there — left JwtAuthGuard-only rather than guessing PinGuard onto an
  // action the spec doesn't literally list; revisit if that's the wrong call.
  @UseGuards(JwtAuthGuard)
  @Post('campaigns/:campaignId/apply')
  apply(
    @CurrentAccount() accountId: string,
    @Param('campaignId') campaignId: string,
    @Body() dto: ApplyToCampaignDto,
  ) {
    return this.opportunityHub.apply({
      campaignId,
      accountId,
      nonMonetaryEligibilityReasons: dto.nonMonetaryEligibilityReasons ?? [],
      coopPoolParticipationScore: dto.coopPoolParticipationScore,
    });
  }

  // Admin oversight — list campaigns, optionally filtered by status (e.g. ?status=open to find
  // Random Draw campaigns ready to run).
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('opportunity-hub/campaigns')
  listCampaigns(@Query('status') status?: OpportunityCampaignStatus) {
    return this.opportunityHub.listCampaigns(status);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('opportunity-hub/campaigns/:campaignId')
  getCampaign(@Param('campaignId') campaignId: string) {
    return this.opportunityHub.getCampaignWithApplications(campaignId);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('opportunity-hub/campaigns/:campaignId/open')
  openCampaign(@Param('campaignId') campaignId: string) {
    return this.opportunityHub.openCampaign(campaignId);
  }

  // Runs the actual draw ceremony — random indices are generated server-side (crypto.randomInt),
  // never supplied by the caller (WEI-DEC-0003 / Article IX: no bidding, no hand-picking winners).
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('opportunity-hub/campaigns/:campaignId/draw')
  runRandomDraw(@Param('campaignId') campaignId: string) {
    return this.opportunityHub.runRandomDraw(campaignId);
  }
}
