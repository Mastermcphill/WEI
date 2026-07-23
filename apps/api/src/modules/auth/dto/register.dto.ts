import { IsDateString, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { AccountType } from '@prisma/client';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString()
  @MinLength(1)
  displayName!: string;

  @IsEnum(AccountType)
  accountType!: AccountType;

  @IsOptional()
  @IsString()
  generalLocation?: string;

  // Volume 1.2 §1 registration field. Optional at the DTO level for organization-type accounts
  // (a company doesn't have a date of birth) — AuthService only stores it when provided, and the
  // Risk Engine's shared-DOB detector (Volume 1.2 §2) naturally only ever matches individuals.
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;
}
