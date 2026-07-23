'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PHASE_1_LANES } from '@wei/contracts';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import { computeCategoryLeaderboard, computeRecognitionWall, computeCircleLeaderboard } from '@/lib/api';

// Compute triggers only — not scheduled yet (Volume 3 §8 backlog). Only Phase 1 lanes are listed
// since an unreleased lane's leaderboard would just recompute to an empty result every time.
export default function LeaderboardsPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [status, setStatus] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>) {
    if (!token) return;
    setStatus((s) => ({ ...s, [key]: 'Computing…' }));
    setError(null);
    try {
      await fn();
      setStatus((s) => ({ ...s, [key]: 'Done.' }));
    } catch (err) {
      setError(handleAdminApiError(err, router));
      setStatus((s) => ({ ...s, [key]: 'Failed.' }));
    }
  }

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Leaderboards</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Each compute replaces ALL of a leaderboard's entries in one transaction (Volume 1.1 §10) —
        safe to re-run.
      </p>
      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}

      <div className="mt-6 space-y-3">
        {PHASE_1_LANES.map((lane) => (
          <ComputeRow
            key={lane}
            label={`Category — ${lane}`}
            status={status[lane]}
            onRun={() => run(lane, () => computeCategoryLeaderboard(token, lane))}
          />
        ))}
        <ComputeRow
          label="Recognition Wall (all-time)"
          status={status.recognitionWall}
          onRun={() => run('recognitionWall', () => computeRecognitionWall(token))}
        />
        <ComputeRow
          label="Circles (this month)"
          status={status.circles}
          onRun={() => run('circles', () => computeCircleLeaderboard(token))}
        />
      </div>
    </div>
  );
}

function ComputeRow({ label, status, onRun }: { label: string; status?: string; onRun: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-light-border p-4 dark:border-dark-border">
      <span className="font-medium capitalize">{label}</span>
      <div className="flex items-center gap-3">
        {status && <span className="text-sm text-light-text-muted dark:text-dark-text-muted">{status}</span>}
        <button onClick={onRun} className="rounded-md bg-accent-default px-4 py-1.5 text-sm font-medium text-white">
          Compute
        </button>
      </div>
    </div>
  );
}
