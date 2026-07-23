'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import { listFraudReports, reviewFraudReport, decideAppeal, type FraudReport } from '@/lib/api';

export default function FraudReportsPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [reports, setReports] = useState<FraudReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  function reload() {
    if (!token) return;
    listFraudReports(token)
      .then(setReports)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  useEffect(reload, [token, router]);

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Fraud Reports</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Open and reviewing reports — confirming fraud-flags the case (Volume 2 Part C). A
        different reviewer must handle any appeal than the one who confirmed.
      </p>
      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}
      {reports?.length === 0 && <p className="mt-6 text-light-text-muted dark:text-dark-text-muted">No open reports.</p>}
      <ul className="mt-6 space-y-3">
        {reports?.map((r) => (
          <li key={r.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{r.case.account.displayName}</p>
                <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">Reason: {r.reason}</p>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  Status: {r.status} · Filed {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
              >
                {expanded === r.id ? 'Cancel' : r.status === 'open' || r.status === 'reviewing' ? 'Review' : 'Appeal'}
              </button>
            </div>
            {expanded === r.id && (
              <ActionForm
                token={token}
                report={r}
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

function ActionForm({
  token,
  report,
  onDone,
  onError,
}: {
  token: string;
  report: FraudReport;
  onDone: () => void;
  onError: (err: unknown) => void;
}) {
  const isOpenTriage = report.status === 'open' || report.status === 'reviewing';
  const [decision, setDecision] = useState<'confirmed' | 'dismissed'>('confirmed');
  const [outcome, setOutcome] = useState<'upheld' | 'overturned'>('upheld');
  const [reasoning, setReasoning] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isOpenTriage) {
        await reviewFraudReport(token, report.id, { decision, reasoning });
      } else {
        await decideAppeal(token, report.id, { outcome });
      }
      onDone();
    } catch (err) {
      onError(err);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-light-border pt-4 dark:border-dark-border">
      {isOpenTriage ? (
        <>
          <select
            value={decision}
            onChange={(e) => setDecision(e.target.value as typeof decision)}
            className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          >
            <option value="confirmed">Confirmed — fraud-flag the case</option>
            <option value="dismissed">Dismissed</option>
          </select>
          <textarea
            required
            placeholder="Reasoning"
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </>
      ) : (
        <select
          value={outcome}
          onChange={(e) => setOutcome(e.target.value as typeof outcome)}
          className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
        >
          <option value="upheld">Upheld</option>
          <option value="overturned">Overturned — reverses the fraud flag</option>
        </select>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Submit'}
      </button>
    </form>
  );
}
