import { Module } from '@nestjs/common';
import { DiscoverabilityService } from './discoverability.service';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [DiscoverabilityService],
  exports: [DiscoverabilityService],
})
export class DiscoverabilityModule {}
