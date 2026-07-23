import { BadRequestException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { PinService } from '../pin.service';

const PIN_HEADER = 'x-wei-pin';

// Applied AFTER JwtAuthGuard on any route Volume 1.2 §1 lists as PIN-gated: donations, voting,
// posting requests, changing password, editing profile, updating payment info, withdrawals,
// account deletion, recovery settings. The PIN travels in a header (never the JSON body, so it
// never accidentally ends up logged alongside ordinary request-body audit logging) and is
// verified fresh on every request — see pin.service.ts for why there's no cached "PIN session."
@Injectable()
export class PinGuard implements CanActivate {
  constructor(private readonly pin: PinService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accountId: string | undefined = request.user?.accountId;
    const pin: string | undefined = request.headers[PIN_HEADER];

    if (!accountId) throw new BadRequestException('Authentication required before PIN check');
    if (!pin) throw new BadRequestException(`Missing ${PIN_HEADER} header`);

    await this.pin.verifyPin(accountId, pin);
    return true;
  }
}
