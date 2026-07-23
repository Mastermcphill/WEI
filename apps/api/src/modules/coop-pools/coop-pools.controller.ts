import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CoopPoolsService } from './coop-pools.service';
import { FormPoolDto } from './dto/form-pool.dto';
import { TransitionMembershipDto } from './dto/transition-membership.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

// Admin-only oversight tooling (Vol.1.1 §11: "Co-op Pool oversight — dropout/standby management,
// paid-in threshold exceptions, partner fulfillment disputes"). Co-op Pools is a Phase 4 lane
// (Volume 5 §4) not yet released to end users — this controller exposes ADMIN tooling ahead of
// that public release, which is a deliberate call (admins need to be able to form/manage pools
// before the lane goes live) but worth flagging: nothing here is reachable by a non-admin caller.
@Controller('admin/coop-pools')
@UseGuards(JwtAuthGuard, AdminGuard)
export class CoopPoolsController {
  constructor(private readonly coopPools: CoopPoolsService) {}

  @Get()
  listPools() {
    return this.coopPools.listPools();
  }

  @Get(':poolId')
  getPool(@Param('poolId') poolId: string) {
    return this.coopPools.getPoolWithMemberships(poolId);
  }

  @Post()
  formPool(@Body() dto: FormPoolDto) {
    return this.coopPools.formPool(dto);
  }

  // Covers all three admin-manual actions from Vol.1.1 §11 (drop, threshold exception, mark
  // received) — they're all just a `to` + `reason` transition; the admin UI decides which one to
  // send based on the button clicked, matching CoopPoolsService.transitionMembership's own docs.
  @Post('memberships/:membershipId/transition')
  transitionMembership(@Param('membershipId') membershipId: string, @Body() dto: TransitionMembershipDto) {
    return this.coopPools.transitionMembership({
      membershipId,
      to: dto.to,
      eventType: 'AdminActionTaken',
      reason: dto.reason,
    });
  }
}
