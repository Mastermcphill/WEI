import { ArrayMinSize, IsArray, IsInt, IsString, Min, MinLength } from 'class-validator';

export class FormPoolDto {
  @IsString()
  @MinLength(1)
  category!: string;

  @IsString()
  @MinLength(1)
  priceTier!: string;

  @IsInt()
  @Min(1)
  targetCycleLength!: number;

  // Turn order is set once at pool formation and is immutable thereafter (Vol.1 §17) — this
  // array's order IS the turn order.
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  memberAccountIds!: string[];
}
