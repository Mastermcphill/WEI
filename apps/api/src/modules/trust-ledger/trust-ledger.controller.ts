import { Controller, Get } from '@nestjs/common';
import { TrustLedgerService } from './trust-ledger.service';

// Public, unauthenticated — the Trust Ledger (Volume 1 §2) is the one place radical transparency
// lives unconditionally. No guard on this controller is correct, not an oversight.
@Controller('trust-ledger')
export class TrustLedgerController {
  constructor(private readonly trustLedger: TrustLedgerService) {}

  @Get('latest')
  latest() {
    return this.trustLedger.latest();
  }
}
