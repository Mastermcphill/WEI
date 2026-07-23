import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 12;

export interface JwtPayload {
  sub: string; // accountId
  sid: string; // RefreshSession id — what makes this token revocable before its own expiry
}

// Login mechanism is now a real WEI_FOUNDATION decision (Volume 1.2 §1, WEI-DEC-0001) — email +
// password, JWT bearer tokens. Credentials live in their own table (schema.prisma `Credential`),
// never on Account, so a careless `select: { ... }` on Account can't leak a password hash
// (extends the same discipline Volume 0 §3 requires for legal name / BVN-NIN).
//
// Session revocation (RefreshSession + sid claim) is adapted from a prior project's design —
// see session-revocation.ts. Without it a stolen/leaked token stays valid until it naturally
// expires; with it, `logout()` takes effect on the very next request.
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterDto, deviceId?: string) {
    const existing = await this.prisma.credential.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException('An account with this email already exists');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const account = await this.prisma.account.create({
      data: {
        accountType: input.accountType,
        displayName: input.displayName,
        generalLocation: input.generalLocation,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        reputation: { create: {} },
        credential: {
          create: { email: input.email, passwordHash },
        },
      },
      select: { id: true, accountType: true, displayName: true },
    });

    return this.issueToken(account.id, deviceId);
  }

  async login(input: LoginDto, deviceId?: string) {
    const credential = await this.prisma.credential.findUnique({
      where: { email: input.email },
    });
    if (!credential) throw new UnauthorizedException('Invalid credentials');

    const matches = await bcrypt.compare(input.password, credential.passwordHash);
    if (!matches) throw new UnauthorizedException('Invalid credentials');

    return this.issueToken(credential.accountId, deviceId);
  }

  // Revokes the session immediately — the JWT itself keeps parsing fine until it expires, but
  // JwtStrategy.validate() checks RefreshSession on every request, so a revoked sid stops
  // authenticating right away rather than waiting out JWT_EXPIRES_IN.
  async logout(sessionId: string) {
    await this.prisma.refreshSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  // deviceId is the client-supplied x-wei-device-id header (see auth.controller.ts) — recorded
  // on the session purely for the Risk Engine's shared-device detector (Volume 1.2 §2). It is
  // never used for auth decisions itself; a missing device id just means this session is
  // invisible to that one detector, not that login is blocked.
  private async issueToken(accountId: string, deviceId?: string) {
    const expiresAt = new Date(Date.now() + this.expiresInMs());
    const session = await this.prisma.refreshSession.create({
      data: { accountId, expiresAt, deviceId },
    });
    const payload: JwtPayload = { sub: accountId, sid: session.id };
    return { accessToken: this.jwt.sign(payload), accountId };
  }

  // Mirrors JWT_EXPIRES_IN so RefreshSession.expiresAt and the JWT's own `exp` agree — a session
  // that outlives its token (or vice versa) would make one of the two checks meaningless.
  private expiresInMs(): number {
    const raw = process.env.JWT_EXPIRES_IN || '7d';
    const match = /^(\d+)([smhd])$/.exec(raw.trim());
    if (!match) return 7 * 24 * 60 * 60 * 1000;
    const value = Number(match[1]);
    const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] as 's' | 'm' | 'h' | 'd'];
    return value * unitMs;
  }
}
