import { Module } from '@nestjs/common';
import { ImpactFundService } from './impact-fund.service';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [ImpactFundService],
  exports: [ImpactFundService],
})
export class ImpactFundModule {}
