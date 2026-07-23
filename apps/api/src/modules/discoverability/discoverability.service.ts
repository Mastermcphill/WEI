import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';

const ANONYMOUS_ACCOUNT_ID = '00000000-0000-0000-0000-000000000000';

// Read-only by design (Volume 3 §4). This service NEVER writes is_discoverable — that column is
// maintained exclusively by the Postgres triggers in docs/is_discoverable.sql. Any code path here
// that assigns to isDiscoverable is a bug, not a feature.
@Injectable()
export class DiscoverabilityService {
  constructor(private readonly prisma: PrismaService) {}

  // Every query that reads Account rows on behalf of a specific viewer MUST go through this —
  // it opens a transaction, sets the session variable the RLS policies in
  // docs/is_discoverable.sql §3 key off (`app.current_account_id`), and runs `fn` inside it.
  // `SET LOCAL` cannot bind parameters directly (Postgres protocol limitation), so this uses
  // `set_config(...)` via Prisma's tagged-template `$executeRaw`, which IS parameterized —
  // never interpolate accountId into a raw SQL string here.
  async withAccountContext<T>(
    accountId: string | null,
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_account_id', ${accountId ?? ANONYMOUS_ACCOUNT_ID}, true)`;
      return fn(tx);
    });
  }

  // Convenience read — still goes through RLS via withAccountContext, so this returns false for
  // a non-owner querying a non-discoverable account rather than throwing, matching "cannot be
  // found, searched, or clicked on" (Volume 0 §7) rather than leaking existence via an error.
  async isDiscoverable(viewerAccountId: string | null, targetAccountId: string): Promise<boolean> {
    return this.withAccountContext(viewerAccountId, async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: targetAccountId },
        select: { isDiscoverable: true },
      });
      return account?.isDiscoverable ?? false;
    });
  }
}
