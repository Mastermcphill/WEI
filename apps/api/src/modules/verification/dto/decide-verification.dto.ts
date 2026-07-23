import { IsBoolean, IsEnum, IsIn, IsString, MinLength } from 'class-validator';
import { VerificationTier } from '@prisma/client';

export class DecideVerificationDto {
  @IsEnum(VerificationTier)
  tier!: VerificationTier;

  @IsIn(['approved', 'rejected', 'needs_more_info'])
  decision!: 'approved' | 'rejected' | 'needs_more_info';

  @IsString()
  @MinLength(1)
  reasoning!: string;

  @IsBoolean()
  conflictOfInterestCheckPassed!: boolean;
}
