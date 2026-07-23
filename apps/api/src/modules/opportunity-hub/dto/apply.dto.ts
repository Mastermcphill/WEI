import { IsArray, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ApplyToCampaignDto {
  // Allowed to be empty — an empty array is exactly what "no non-monetary path" looks like.
  // OpportunityHubService.apply() is where that becomes a hard block, and only for random_draw
  // campaigns (WEI-DEC-0003) — this DTO must not pre-empt that by requiring non-empty here.
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  nonMonetaryEligibilityReasons?: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  coopPoolParticipationScore?: number;
}
