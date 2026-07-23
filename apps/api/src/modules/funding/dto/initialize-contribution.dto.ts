import { IsEmail, IsNumber, Min } from 'class-validator';

export class InitializeContributionDto {
  @IsNumber()
  @Min(1)
  amount!: number;

  @IsEmail()
  email!: string;
}
