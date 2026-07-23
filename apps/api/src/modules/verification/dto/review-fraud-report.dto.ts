import { IsIn, IsString, MinLength } from 'class-validator';

export class ReviewFraudReportDto {
  @IsIn(['confirmed', 'dismissed'])
  decision!: 'confirmed' | 'dismissed';

  @IsString()
  @MinLength(1)
  reasoning!: string;
}
