import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LANE_NAMES, PRIORITY_BAND_LABELS, type LaneName } from '@wei/contracts';
import { listCasesByLane } from '@/lib/api';

// Server component, public. Volume 0 §7/Article VIII: this is the ONLY place a case is
// discoverable from — scoped to its own lane, never a cross-lane or free-text search. Do not add
// a search box to this page.
export default async function LaneBrowsePage({ params }: { params: Promise<{ lane: string }> }) {
  const { lane } = await params;
  if (!(LANE_NAMES as readonly string[]).includes(lane)) notFound();

  const cases = await listCasesByLane(lane as LaneName);

  return (
    <div>
      <h1 className="text-2xl font-semibold capitalize">{lane.replace('_', ' ')}</h1>
      {cases.length === 0 ? (
        <p className="mt-4 text-light-text-muted dark:text-dark-text-muted">
          No active cases in this category right now.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {cases.map((c) => {
            const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Number(c.goalAmount)) * 100));
            return (
              <li key={c.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
                <Link href={`/cases/${lane}/${c.id}`} className="text-lg font-medium hover:underline">
                  {c.account.displayName}
                  {c.account.generalLocation ? ` · ${c.account.generalLocation}` : ''}
                </Link>
                <span className="ml-3 rounded-pill bg-semantic-info/10 px-2 py-0.5 text-xs text-semantic-info">
                  {PRIORITY_BAND_LABELS[c.priorityBand]}
                </span>
                <p className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">{c.storyNeed}</p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-pill bg-light-bg-2 dark:bg-dark-bg-2">
                  <div className="h-full bg-accent-default" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  ₦{Number(c.raisedAmount).toLocaleString()} raised of ₦{Number(c.goalAmount).toLocaleString()} ({pct}%)
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
