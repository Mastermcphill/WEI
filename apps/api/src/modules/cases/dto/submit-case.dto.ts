import { IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { LaneName, VerificationTier } from '@prisma/client';

export class SubmitCaseDto {
  @IsEnum(LaneName)
  laneName!: LaneName;

  @IsEnum(VerificationTier)
  verificationTier!: VerificationTier;

  @IsString()
  @MinLength(1)
  storySituation!: string;

  @IsString()
  @MinLength(1)
  storyNeed!: string;

  @IsString()
  @MinLength(1)
  storyAfter!: string;

  @IsOptional()
  @IsString()
  storyAboutMe?: string;

  @IsNumber()
  @Min(1)
  goalAmount!: number;
}
