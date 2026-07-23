import { IsIn, IsString, MinLength } from 'class-validator';

export class ResolveFlagDto {
  @IsIn(['confirmed', 'dismissed'])
  outcome!: 'confirmed' | 'dismissed';

  @IsString()
  @MinLength(1)
  notes!: string;
}
