import { Body, Controller, Get, HttpCode, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { SetPreferenceDto } from './dto/set-preference.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentAccount } from '../auth/decorators/current-account.decorator';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentAccount() accountId: string, @Query('unreadOnly') unreadOnly?: string) {
    return this.notifications.list(accountId, unreadOnly === 'true');
  }

  @HttpCode(204)
  @Post(':id/read')
  async markRead(@CurrentAccount() accountId: string, @Param('id') id: string) {
    await this.notifications.markRead(accountId, id);
  }

  @Get('preferences')
  getPreferences(@CurrentAccount() accountId: string) {
    return this.notifications.getPreferences(accountId);
  }

  @HttpCode(204)
  @Put('preferences')
  async setPreference(@CurrentAccount() accountId: string, @Body() dto: SetPreferenceDto) {
    await this.notifications.setPreference(accountId, dto.type as any, dto.enabled);
  }
}
