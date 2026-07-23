// Pure function, no DB access. Same-DOB clustering — like shared-device, a cluster at or above
// threshold is a signal. Genuinely more error-prone than device clustering (siblings, twins, and
// coincidence all produce false positives), which is why it's weighted lower in
// risk-engine.service.ts's severity mapping — this signal alone should rarely justify more than
// `low` severity; it's meant to compound with other signals (same device + same DOB is a much
// stronger combined signal than either alone, but that combination isn't computed here — this
// detector only reports its own axis).
export const SHARED_DOB_THRESHOLD = 3;

export interface AccountDobInput {
  accountId: string;
  dateOfBirth: Date;
}

export interface SharedDobFlag {
  dateOfBirth: string; // ISO date, no time component
  accountIds: string[];
}

export function detectSharedDateOfBirth(accounts: AccountDobInput[]): SharedDobFlag[] {
  const byDob = new Map<string, Set<string>>();

  for (const a of accounts) {
    const key = a.dateOfBirth.toISOString().slice(0, 10);
    const set = byDob.get(key) ?? new Set<string>();
    set.add(a.accountId);
    byDob.set(key, set);
  }

  const flags: SharedDobFlag[] = [];
  for (const [dateOfBirth, accountIds] of byDob) {
    if (accountIds.size >= SHARED_DOB_THRESHOLD) {
      flags.push({ dateOfBirth, accountIds: [...accountIds] });
    }
  }
  return flags;
}
