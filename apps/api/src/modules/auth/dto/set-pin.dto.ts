import { Matches } from 'class-validator';

export class SetPinDto {
  // Exactly 4 digits (Vol.1.2 §1: "4-digit PIN"). Deliberately not IsNumberString — that would
  // accept "0004" and "4" as equal-looking inputs from a client typo; a strict 4-digit regex
  // treats the PIN as an opaque string of digits, which is what it actually is.
  @Matches(/^\d{4}$/, { message: 'PIN must be exactly 4 digits' })
  pin!: string;
}
