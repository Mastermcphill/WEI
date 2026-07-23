import { IsBoolean, IsIn } from 'class-validator';
import { NOTIFICATION_TYPES, NotificationType } from '@wei/contracts';

export class SetPreferenceDto {
  @IsIn(NOTIFICATION_TYPES)
  type!: NotificationType;

  @IsBoolean()
  enabled!: boolean;
}
