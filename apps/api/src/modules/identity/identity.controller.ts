import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@Controller('accounts')
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}

  // Anonymous viewing is allowed — is_discoverable RLS (docs/is_discoverable.sql §3) decides
  // what comes back, not this controller. A non-discoverable individual profile returns null
  // here exactly as it would for a nonexistent id (Volume 0 §7: existence must not leak).
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  getPublicProfile(@CurrentAccount() viewerAccountId: string | null, @Param('id') id: string) {
    return this.identity.getPublicProfile(viewerAccountId, id);
  }
}
