import { Module } from '@nestjs/common';
import { DecisionRegisterService } from './decision-register.service';
import { DecisionRegisterController } from './decision-register.controller';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [DecisionRegisterService],
  controllers: [DecisionRegisterController],
  exports: [DecisionRegisterService],
})
export class DecisionRegisterModule {}
