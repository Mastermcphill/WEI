import { Body, Controller, Get, Headers, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SetPinDto } from './dto/set-pin.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentAccount } from './decorators/current-account.decorator';
import { CurrentSession } from './decorators/current-session.decorator';
import { IdentityService } from '../identity/identity.service';
import { PinService } from './pin.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly identity: IdentityService,
    private readonly pin: PinService,
  ) {}

  // x-wei-device-id is client-generated and persisted locally (not a hardware serial) — feeds
  // the Risk Engine's shared-device detector (Volume 1.2 §2) only; login never fails or behaves
  // differently based on its presence.
  @Post('register')
  register(@Body() dto: RegisterDto, @Headers('x-wei-device-id') deviceId?: string) {
    return this.auth.register(dto, deviceId);
  }

  @Post('login')
  login(@Body() dto: LoginDto, @Headers('x-wei-device-id') deviceId?: string) {
    return this.auth.login(dto, deviceId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentAccount() accountId: string) {
    return this.identity.getOwnProfile(accountId);
  }

  // Sets or changes the PIN (Volume 1.2 §1). Deliberately NOT PinGuard-gated — an account with
  // no PIN yet has none to verify against. KNOWN GAP: changing an *existing* PIN doesn't require
  // re-entering the old one; if that turns out to matter, add a PinGuard-equivalent check here
  // that reads the old PIN from the body instead of the header, rather than reusing PinGuard as-is.
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Post('pin')
  async setPin(@CurrentAccount() accountId: string, @Body() dto: SetPinDto) {
    await this.pin.setPin(accountId, dto.pin);
  }

  // Revokes the current session immediately (see session-revocation.ts) — the bearer token
  // stops authenticating on its very next use, rather than staying valid until JWT_EXPIRES_IN.
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Post('logout')
  async logout(@CurrentSession() sessionId: string) {
    await this.auth.logout(sessionId);
  }
}
