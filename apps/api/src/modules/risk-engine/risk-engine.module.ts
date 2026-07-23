import { Module } from '@nestjs/common';
import { RiskEngineService } from './risk-engine.service';
import { RiskEngineController } from './risk-engine.controller';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [RiskEngineService],
  controllers: [RiskEngineController],
  exports: [RiskEngineService],
})
export class RiskEngineModule {}
