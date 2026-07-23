import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../common/prisma.service';
import { JwtPayload } from '../auth.service';
import { isRefreshSessionActiveForAccount } from '../session-revocation';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'change-me-to-a-real-secret'),
    });
  }

  // Return value becomes `req.user`. Checks the RefreshSession the token's `sid` claim points at
  // — this is what makes logout/revocation take effect immediately instead of waiting for the
  // JWT's own expiry (session-revocation.ts, adapted from a prior project's design).
  async validate(payload: JwtPayload) {
    if (!payload.sub || !payload.sid) throw new UnauthorizedException();

    const [account, session] = await Promise.all([
      this.prisma.account.findUnique({ where: { id: payload.sub }, select: { id: true, deletedAt: true } }),
      this.prisma.refreshSession.findUnique({ where: { id: payload.sid } }),
    ]);

    if (!account || account.deletedAt) throw new UnauthorizedException();
    if (!isRefreshSessionActiveForAccount(session, account.id)) {
      throw new UnauthorizedException('Session is no longer active');
    }

    return { accountId: account.id, sessionId: payload.sid };
  }
}
