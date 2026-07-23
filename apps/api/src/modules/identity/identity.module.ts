import { Module } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { IdentityController } from './identity.controller';
import { DiscoverabilityModule } from '../discoverability/discoverability.module';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule, DiscoverabilityModule],
  providers: [IdentityService],
  controllers: [IdentityController],
  exports: [IdentityService],
})
export class IdentityModule {}
