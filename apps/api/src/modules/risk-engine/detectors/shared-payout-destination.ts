// Pure function, no DB access. Flags multiple distinct case-owner accounts whose Payouts (Vol.3
// §2 `Payout`, toType = recipient_bank) resolved to the same bank destination reference — a
// meaningful fraud signal WEI_FOUNDATION explicitly calls out (Volume 1.2 §2) but that no
// surveyed prior project implemented (both LifeNest and lagos_runner had no cross-account
// payout-destination dedup — built fresh here). Threshold is 2, not 3 like the other detectors:
// two unrelated help-seekers legitimately sharing a payout destination is already unusual (a
// shared family account is the main legitimate case, and that's exactly the kind of thing this
// signal should surface for a human to distinguish from a sockpuppet cluster).
export const SHARED_PAYOUT_DESTINATION_THRESHOLD = 2;

export interface PayoutDestinationInput {
  accountId: string; // the Case owner whose case this payout fulfilled
  toRef: string; // Payout.toRef when toType = recipient_bank
}

export interface SharedPayoutDestinationFlag {
  toRef: string;
  accountIds: string[];
}

export function detectSharedPayoutDestination(payouts: PayoutDestinationInput[]): SharedPayoutDestinationFlag[] {
  const byDestination = new Map<string, Set<string>>();

  for (const p of payouts) {
    const set = byDestination.get(p.toRef) ?? new Set<string>();
    set.add(p.accountId);
    byDestination.set(p.toRef, set);
  }

  const flags: SharedPayoutDestinationFlag[] = [];
  for (const [toRef, accountIds] of byDestination) {
    if (accountIds.size >= SHARED_PAYOUT_DESTINATION_THRESHOLD) {
      flags.push({ toRef, accountIds: [...accountIds] });
    }
  }
  return flags;
}
