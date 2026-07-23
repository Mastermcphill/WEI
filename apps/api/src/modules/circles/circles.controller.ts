import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CirclesService } from './circles.service';
import { CreateCircleDto } from './dto/create-circle.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@UseGuards(JwtAuthGuard)
@Controller('circles')
export class CirclesController {
  constructor(private readonly circles: CirclesService) {}

  @Post()
  create(@CurrentAccount() accountId: string, @Body() dto: CreateCircleDto) {
    return this.circles.create(accountId, dto.name);
  }

  @Get('mine')
  listMine(@CurrentAccount() accountId: string) {
    return this.circles.listForAccount(accountId);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.circles.getWithMembers(id);
  }

  @Post(':id/join')
  join(@CurrentAccount() accountId: string, @Param('id') circleId: string) {
    return this.circles.join(circleId, accountId);
  }

  @Delete(':id/leave')
  leave(@CurrentAccount() accountId: string, @Param('id') circleId: string) {
    return this.circles.leave(circleId, accountId);
  }
}
