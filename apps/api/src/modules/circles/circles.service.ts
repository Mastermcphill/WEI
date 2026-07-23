import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

// Owns Circle, CircleMembership (Volume 1.1 §10). Membership itself is the leaderboard opt-in
// for Circle activity — there's no separate toggle, unlike individual accounts'
// `leaderboardOptIn` (Volume 1.1 §8's "separate switch from Named"). Joining/leaving fires the
// `circle_memberships` triggers in docs/is_discoverable.sql, which recompute is_discoverable for
// exactly the account that joined/left — never the whole Circle's other members.
@Injectable()
export class CirclesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerAccountId: string, name: string) {
    return this.prisma.circle.create({
      data: {
        name,
        ownerAccountId,
        memberships: { create: { accountId: ownerAccountId } },
      },
    });
  }

  async join(circleId: string, accountId: string) {
    const existing = await this.prisma.circleMembership.findUnique({
      where: { circleId_accountId: { circleId, accountId } },
    });
    if (existing) throw new ConflictException('Already a member of this Circle');

    return this.prisma.circleMembership.create({ data: { circleId, accountId } });
  }

  async leave(circleId: string, accountId: string) {
    const circle = await this.prisma.circle.findUniqueOrThrow({ where: { id: circleId } });
    if (circle.ownerAccountId === accountId) {
      throw new ForbiddenException('The Circle owner cannot leave — transfer ownership or delete the Circle instead');
    }

    await this.prisma.circleMembership.deleteMany({ where: { circleId, accountId } });
  }

  async getWithMembers(circleId: string) {
    return this.prisma.circle.findUniqueOrThrow({
      where: { id: circleId },
      include: {
        memberships: { select: { account: { select: { id: true, displayName: true, photoUrl: true } } } },
      },
    });
  }

  async listForAccount(accountId: string) {
    return this.prisma.circle.findMany({
      where: { memberships: { some: { accountId } } },
      select: { id: true, name: true, ownerAccountId: true, createdAt: true },
    });
  }
}
