import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EventBusService } from '../../common/events/event-bus.service';
import { DiscoverabilityService } from '../discoverability/discoverability.service';
import { AccountType } from '@prisma/client';

// Owns Account + Reputation (Volume 3 §2 "Identity & Accounts"). Legal name / BVN-NIN handling
// stays entirely inside this module — no other module should touch legalNameEncrypted directly
// (Volume 0 §3: verification data is never rendered on any profile).
@Injectable()
export class IdentityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventBusService,
    private readonly discoverability: DiscoverabilityService,
  ) {}

  async createAccount(input: {
    accountType: AccountType;
    displayName: string;
    generalLocation?: string;
  }) {
    const account = await this.prisma.account.create({
      data: {
        accountType: input.accountType,
        displayName: input.displayName,
        generalLocation: input.generalLocation,
        reputation: { create: {} },
      },
    });
    // isDiscoverable recompute fires from the account_type-change trigger on INSERT
    // (docs/is_discoverable.sql §2) — no manual event append needed here.
    return account;
  }

  // Field selection mirrors Volume 1 §12's visibility matrix: an org account's fields are public
  // by default (Vol.1 §9); an individual's are gated behind is_discoverable, enforced by the RLS
  // policy that withAccountContext activates — if the row comes back null here for a non-owner,
  // it means either the account doesn't exist or it isn't discoverable to this viewer, and
  // Volume 0 §7 requires those two cases to be indistinguishable from the outside.
  async getPublicProfile(viewerAccountId: string | null, targetAccountId: string) {
    return this.discoverability.withAccountContext(viewerAccountId, (tx) =>
      tx.account.findUnique({
        where: { id: targetAccountId },
        select: {
          id: true,
          accountType: true,
          displayName: true,
          photoUrl: true,
          generalLocation: true,
          isDiscoverable: true,
        },
      }),
    );
  }

  async getOwnProfile(accountId: string) {
    return this.prisma.account.findUniqueOrThrow({
      where: { id: accountId },
      select: {
        id: true,
        accountType: true,
        displayName: true,
        photoUrl: true,
        generalLocation: true,
        identityVerificationStatus: true,
        isDiscoverable: true,
        createdAt: true,
      },
    });
  }
}
