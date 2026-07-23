import { IsString, MinLength } from 'class-validator';

export class CreateCircleDto {
  @IsString()
  @MinLength(1)
  name!: string;
}
