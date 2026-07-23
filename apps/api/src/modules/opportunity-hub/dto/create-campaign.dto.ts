import { IsEnum, IsInt, IsString, Min, MinLength } from 'class-validator';
import { OpportunityCategory, SelectionMethod } from '@prisma/client';

export class CreateCampaignDto {
  @IsEnum(OpportunityCategory)
  category!: OpportunityCategory;

  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @MinLength(1)
  description!: string;

  @IsEnum(SelectionMethod)
  selectionMethod!: SelectionMethod;

  @IsInt()
  @Min(1)
  slotsAvailable!: number;
}
