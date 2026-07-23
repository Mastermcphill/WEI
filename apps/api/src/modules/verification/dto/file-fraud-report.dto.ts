import { IsString, MinLength } from 'class-validator';

export class FileFraudReportDto {
  @IsString()
  @MinLength(1)
  reason!: string;
}
