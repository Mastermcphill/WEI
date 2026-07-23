import { Module } from '@nestjs/common';
import { OpportunityHubService } from './opportunity-hub.service';
import { OpportunityHubController } from './opportunity-hub.controller';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [OpportunityHubService],
  controllers: [OpportunityHubController],
  exports: [OpportunityHubService],
})
export class OpportunityHubModule {}
