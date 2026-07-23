import { Module } from '@nestjs/common';
import { TrustLedgerService } from './trust-ledger.service';
import { TrustLedgerController } from './trust-ledger.controller';
import { CommonModule } from '../../common/common.module';
import { ImpactFundModule } from '../impact-fund/impact-fund.module';

@Module({
  imports: [CommonModule, ImpactFundModule],
  providers: [TrustLedgerService],
  controllers: [TrustLedgerController],
  exports: [TrustLedgerService],
})
export class TrustLedgerModule {}
