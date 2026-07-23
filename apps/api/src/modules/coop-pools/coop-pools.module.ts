import { Module } from '@nestjs/common';
import { CoopPoolsService } from './coop-pools.service';
import { CoopPoolsController } from './coop-pools.controller';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [CoopPoolsController],
  providers: [CoopPoolsService],
  exports: [CoopPoolsService],
})
export class CoopPoolsModule {}
