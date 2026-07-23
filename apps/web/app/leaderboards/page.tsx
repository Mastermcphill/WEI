import { PHASE_1_LANES } from '@wei/contracts';
import { getCategoryLeaderboard, getRecognitionWall, getCircleLeaderboard, type LeaderboardEntry } from '@/lib/api';
import { LeaderboardOptIn } from '@/components/LeaderboardOptIn';

// All three reads are public (no auth) — leaderboards are periodic snapshots computed by an
// admin trigger, not real-time, so a server component fetching at request time is fine here
// (same pattern as the home page's Trust Ledger). Only category leaderboards for Phase 1 lanes
// are shown, matching the rest of the app's Phase 1 restriction.
export default async function LeaderboardsPage() {
  const [categoryResults, recognitionWall, circles] = await Promise.all([
    Promise.all(
      PHASE_1_LANES.map((lane) =>
        getCategoryLeaderboard(lane)
          .then((entries) => ({ lane, entries }))
          .catch(() => ({ lane, entries: [] as LeaderboardEntry[] })),
      ),
    ),
    getRecognitionWall().catch(() => [] as LeaderboardEntry[]),
    getCircleLeaderboard().catch(() => [] as LeaderboardEntry[]),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold">Leaderboards</h1>
        <p className="mt-1 max-w-2xl text-sm text-light-text-secondary dark:text-dark-text-secondary">
          Monthly snapshots of the most generous givers, by category and Circle, plus an all-time
          Recognition Wall. Only donors who chose to be named and opted in to leaderboards appear
          here — anonymous giving never counts toward a rank.
        </p>
        <div className="mt-4">
          <LeaderboardOptIn />
        </div>
      </section>

      {categoryResults.map(({ lane, entries }) => (
        <LeaderboardSection
          key={lane}
          title={`${lane.replace('_', ' ')} — this month`}
          entries={entries}
          nameFor={(e) => e.account?.displayName ?? 'Anonymous'}
        />
      ))}

      <LeaderboardSection title="Recognition Wall — all time" entries={recognitionWall} nameFor={(e) => e.account?.displayName ?? 'Anonymous'} />

      <LeaderboardSection title="Circles — this month" entries={circles} nameFor={(e) => e.circle?.name ?? 'Circle'} />
    </div>
  );
}

function LeaderboardSection({
  title,
  entries,
  nameFor,
}: {
  title: string;
  entries: LeaderboardEntry[];
  nameFor: (entry: LeaderboardEntry) => string;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold capitalize">{title}</h2>
      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-light-text-muted dark:text-dark-text-muted">No entries yet.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between rounded-md border border-light-border p-3 text-sm dark:border-dark-border"
            >
              <span className="flex items-center gap-3">
                <span className="w-6 text-light-text-muted dark:text-dark-text-muted">#{e.rank}</span>
                <span>{nameFor(e)}</span>
              </span>
              {e.displayAmount && <span className="font-medium">₦{Number(e.totalAmount).toLocaleString()}</span>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
