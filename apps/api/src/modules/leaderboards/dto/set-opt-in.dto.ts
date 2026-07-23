import { IsBoolean } from 'class-validator';

export class SetOptInDto {
  @IsBoolean()
  optIn!: boolean;
}
