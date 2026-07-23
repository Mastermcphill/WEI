'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import { listRiskFlags, runRiskSweep, resolveRiskFlag, type RiskFlag } from '@/lib/api';

const SEVERITY_COLOR: Record<string, string> = {
  low: 'text-semantic-info',
  medium: 'text-semantic-warning',
  high: 'text-semantic-danger',
  critical: 'text-semantic-danger',
};

export default function RiskEnginePage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [flags, setFlags] = useState<RiskFlag[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sweeping, setSweeping] = useState(false);
  const [sweepResult, setSweepResult] = useState<string | null>(null);

  function reload() {
    if (!token) return;
    listRiskFlags(token)
      .then(setFlags)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  useEffect(reload, [token, router]);

  async function handleSweep() {
    if (!token) return;
    setSweeping(true);
    setSweepResult(null);
    try {
      const result = await runRiskSweep(token);
      setSweepResult(`${result.created} new flag(s), ${result.skippedExisting} already open for the same signal.`);
      reload();
    } catch (err) {
      setError(handleAdminApiError(err, router));
    } finally {
      setSweeping(false);
    }
  }

  if (!token) return null;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Risk Engine</h1>
          <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
            Detection-only (Volume 1.2 §2) — every flag below needs a human resolution; nothing
            here has already banned, suspended, or re-ranked anyone.
          </p>
        </div>
        <button
          onClick={handleSweep}
          disabled={sweeping}
          className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {sweeping ? 'Sweeping…' : 'Run sweep'}
        </button>
      </div>
      {sweepResult && <p className="mt-3 text-sm text-semantic-success">{sweepResult}</p>}
      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}
      {flags?.length === 0 && <p className="mt-6 text-light-text-muted dark:text-dark-text-muted">No open flags.</p>}
      <ul className="mt-6 space-y-3">
        {flags?.map((f) => (
          <li key={f.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  <span className="capitalize">{f.type.replace(/_/g, ' ')}</span>{' '}
                  <span className={`text-xs uppercase ${SEVERITY_COLOR[f.severity] ?? ''}`}>{f.severity}</span>
                </p>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  {f.relatedAccountIds.length} account(s) implicated · {JSON.stringify(f.details)}
                </p>
              </div>
              <button
                onClick={() => setExpanded(expanded === f.id ? null : f.id)}
                className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
              >
                {expanded === f.id ? 'Cancel' : 'Resolve'}
              </button>
            </div>
            {expanded === f.id && (
              <ResolveForm
                token={token}
                flagId={f.id}
                onDone={() => {
                  setExpanded(null);
                  reload();
                }}
                onError={(err) => setError(handleAdminApiError(err, router))}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResolveForm({
  token,
  flagId,
  onDone,
  onError,
}: {
  token: string;
  flagId: string;
  onDone: () => void;
  onError: (err: unknown) => void;
}) {
  const [outcome, setOutcome] = useState<'confirmed' | 'dismissed'>('dismissed');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await resolveRiskFlag(token, flagId, { outcome, notes });
      onDone();
    } catch (err) {
      onError(err);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-light-border pt-4 dark:border-dark-border">
      <select
        value={outcome}
        onChange={(e) => setOutcome(e.target.value as typeof outcome)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      >
        <option value="dismissed">Dismissed — false positive / legitimate</option>
        <option value="confirmed">Confirmed — real risk signal</option>
      </select>
      <textarea
        required
        placeholder="Resolution notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={3}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Resolve'}
      </button>
    </form>
  );
}
