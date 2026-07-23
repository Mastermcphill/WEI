import { Module } from '@nestjs/common';
import { CirclesService } from './circles.service';
import { CirclesController } from './circles.controller';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [CommonModule],
  providers: [CirclesService],
  controllers: [CirclesController],
  exports: [CirclesService],
})
export class CirclesModule {}
