import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../common/prisma.service';

const SALT_ROUNDS = 12;

// Implements Volume 1.2 §1's two-tier friction model: email+password authenticates a session for
// browsing; the PIN is checked fresh, per sensitive action, by PinGuard below. There is
// deliberately no "PIN-verified session window" — each sensitive-action request must carry the
// PIN itself, matching the spec's plain description ("gates sensitive actions specifically")
// rather than inventing a time-boxed re-auth state that isn't in WEI_FOUNDATION.
@Injectable()
export class PinService {
  constructor(private readonly prisma: PrismaService) {}

  async setPin(accountId: string, pin: string) {
    const pinHash = await bcrypt.hash(pin, SALT_ROUNDS);
    await this.prisma.credential.update({
      where: { accountId },
      data: { pinHash },
    });
  }

  // Used by PinGuard. Throws rather than returning false so every call site fails closed —
  // an account with no PIN set yet cannot perform a PIN-gated action at all, not "any PIN works."
  async verifyPin(accountId: string, pin: string): Promise<void> {
    const credential = await this.prisma.credential.findUniqueOrThrow({ where: { accountId } });
    if (!credential.pinHash) {
      throw new BadRequestException('Set a PIN before performing this action');
    }
    const matches = await bcrypt.compare(pin, credential.pinHash);
    if (!matches) {
      throw new UnauthorizedException('Incorrect PIN');
    }
  }
}
