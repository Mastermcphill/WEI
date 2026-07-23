import { IsOptional, IsString, MinLength } from 'class-validator';

export class PostCaseUpdateDto {
  @IsString()
  @MinLength(1)
  text!: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;
}
