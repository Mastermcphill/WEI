import { Body, Controller, Get, HttpCode, Param, ParseEnumPipe, Post, Put, UseGuards } from '@nestjs/common';
import { LaneName } from '@prisma/client';
import { LeaderboardsService } from './leaderboards.service';
import { SetOptInDto } from './dto/set-opt-in.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@Controller('leaderboards')
export class LeaderboardsController {
  constructor(private readonly leaderboards: LeaderboardsService) {}

  // Public reads — being ON a leaderboard is precisely the state that makes a profile
  // discoverable (Volume 0 §7/Article VIII); the leaderboard itself is a public artifact.
  @Get('category/:lane')
  getCategory(@Param('lane', new ParseEnumPipe(LaneName)) lane: LaneName) {
    return this.leaderboards.getCategoryLeaderboard(lane);
  }

  @Get('recognition-wall')
  getRecognitionWall() {
    return this.leaderboards.getRecognitionWall();
  }

  @Get('circles')
  getCircleLeaderboard() {
    return this.leaderboards.getCircleLeaderboard();
  }

  // Compute triggers are admin-only for now — intended to be called by a scheduler once one
  // exists (Volume 3 §8 backlog), same pattern as the Risk Engine sweep and Trust Ledger snapshot.
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('category/:lane/compute')
  computeCategory(@Param('lane', new ParseEnumPipe(LaneName)) lane: LaneName) {
    return this.leaderboards.computeCategoryLeaderboard(lane, currentMonthStart());
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('recognition-wall/compute')
  computeRecognitionWall() {
    return this.leaderboards.computeRecognitionWall();
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post('circles/compute')
  computeCircles() {
    return this.leaderboards.computeCircleLeaderboard(currentMonthStart());
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Put('opt-in')
  async setOptIn(@CurrentAccount() accountId: string, @Body() dto: SetOptInDto) {
    if (dto.optIn) {
      await this.leaderboards.setOptIn(accountId, true);
    } else {
      await this.leaderboards.optOut(accountId);
    }
  }
}

function currentMonthStart(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}
