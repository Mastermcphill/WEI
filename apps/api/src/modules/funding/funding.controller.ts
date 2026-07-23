import { Body, Controller, Headers, HttpCode, Param, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { FundingService } from './funding.service';
import { InitializeContributionDto } from './dto/initialize-contribution.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PinGuard } from '../auth/guards/pin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';
import { ContributionTargetType } from '@prisma/client';

@Controller()
export class FundingController {
  constructor(private readonly funding: FundingService) {}

  // Donations are PIN-gated (Volume 1.2 §1).
  @UseGuards(JwtAuthGuard, PinGuard)
  @Post('cases/:caseId/contributions/initialize')
  async initializeCaseContribution(
    @CurrentAccount() _accountId: string,
    @Param('caseId') caseId: string,
    @Body() dto: InitializeContributionDto,
  ) {
    return this.funding.initializeContribution({
      targetType: ContributionTargetType.case,
      targetId: caseId,
      caseId,
      amount: dto.amount,
      email: dto.email,
    });
  }

  // Korapay webhook ingress. Signature is verified before anything else touches the body —
  // Volume 3 §5's reconciliation depends on every credited Contribution having actually come
  // from Korapay. `recordContribution` itself is idempotent (unique processorTransactionRef), so
  // Korapay retrying an undelivered webhook is safe by construction, not by convention.
  //
  // No DTO/class-validator here deliberately — this body's shape comes entirely from Korapay,
  // not a WEI client, so "validate the shape we expect" is signature verification + the manual
  // narrowing below, not a class-validator contract.
  @HttpCode(200)
  @Post('webhooks/korapay')
  async korapayWebhook(@Headers('x-korapay-signature') signature: string, @Body() body: Record<string, unknown>) {
    if (!this.funding.verifyWebhook({ payload: body, signature })) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const event = (body as any)?.event as string | undefined;
    const data = (body as any)?.data as Record<string, unknown> | undefined;
    if (event !== 'charge.success' || !data) {
      return { received: true }; // ack everything else so Korapay doesn't retry-storm us
    }

    const metadata = (data.metadata as Record<string, unknown>) || {};
    await this.funding.recordContribution({
      targetType: (metadata.targetType as ContributionTargetType) || ContributionTargetType.case,
      targetId: String(metadata.targetId ?? ''),
      caseId: metadata.targetType === 'case' ? String(metadata.targetId ?? '') : undefined,
      amount: Number(data.amount ?? 0),
      visibilityChoice: 'anonymous',
      processorTransactionRef: String(data.reference ?? ''),
    });

    return { received: true };
  }
}
