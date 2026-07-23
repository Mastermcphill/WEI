// Pure function, no DB access. Flags pairs of accounts whose display names are near-identical —
// a weak signal on its own (common names collide legitimately), which is exactly why it only
// ever produces a `low`/`medium` severity flag (see risk-engine.service.ts) rather than
// anything stronger. Not present in any surveyed prior project — built fresh for WEI, since the
// closest prior art (device clustering) didn't cover profile-similarity signals at all.
export const NAME_SIMILARITY_MAX_DISTANCE = 1; // edit distance <= this counts as similar
export const NAME_SIMILARITY_MIN_LENGTH = 4; // skip very short names — too many false positives

export interface AccountNameInput {
  accountId: string;
  displayName: string;
}

export interface NameSimilarityFlag {
  accountIds: [string, string];
  displayNames: [string, string];
  editDistance: number;
}

// Levenshtein distance — standard DP implementation, O(n*m). Fine at the scale this runs at
// (pairwise within a batch, not the whole user base at once — see risk-engine.service.ts for
// how batches are scoped).
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function detectNameSimilarity(accounts: AccountNameInput[]): NameSimilarityFlag[] {
  const flags: NameSimilarityFlag[] = [];
  const normalized = accounts
    .map((a) => ({ ...a, norm: a.displayName.trim().toLowerCase() }))
    .filter((a) => a.norm.length >= NAME_SIMILARITY_MIN_LENGTH);

  for (let i = 0; i < normalized.length; i++) {
    for (let j = i + 1; j < normalized.length; j++) {
      const a = normalized[i];
      const b = normalized[j];
      if (a.accountId === b.accountId) continue;
      const distance = levenshtein(a.norm, b.norm);
      if (distance <= NAME_SIMILARITY_MAX_DISTANCE) {
        flags.push({
          accountIds: [a.accountId, b.accountId],
          displayNames: [a.displayName, b.displayName],
          editDistance: distance,
        });
      }
    }
  }
  return flags;
}
