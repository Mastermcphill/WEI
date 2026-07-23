'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import { listCasesForReview, decideVerification, type AdminCase } from '@/lib/api';

export default function VerificationQueuePage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [cases, setCases] = useState<AdminCase[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    listCasesForReview(token)
      .then(setCases)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }, [token, router]);

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Verification Queue</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Cases pending verification, oldest first — never auto-approved (Volume 6 §1).
      </p>
      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}
      {cases?.length === 0 && <p className="mt-6 text-light-text-muted dark:text-dark-text-muted">Queue is empty.</p>}
      <ul className="mt-6 space-y-3">
        {cases?.map((c) => (
          <li key={c.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {c.account.displayName} · <span className="capitalize">{c.lane.name}</span>
                </p>
                <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">{c.storyNeed}</p>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  Tier: {c.verificationTier} · Submitted {new Date(c.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
              >
                {expanded === c.id ? 'Cancel' : 'Decide'}
              </button>
            </div>
            {expanded === c.id && (
              <DecideForm
                token={token}
                caseId={c.id}
                tier={c.verificationTier}
                onDone={() => {
                  setExpanded(null);
                  setCases((prev) => prev?.filter((x) => x.id !== c.id) ?? null);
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

function DecideForm({
  token,
  caseId,
  tier,
  onDone,
  onError,
}: {
  token: string;
  caseId: string;
  tier: string;
  onDone: () => void;
  onError: (err: unknown) => void;
}) {
  const [decision, setDecision] = useState<'approved' | 'rejected' | 'needs_more_info'>('approved');
  const [reasoning, setReasoning] = useState('');
  const [coiPassed, setCoiPassed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const isT3 = tier === 'T3_community';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await decideVerification(token, caseId, {
        tier,
        decision,
        reasoning,
        conflictOfInterestCheckPassed: coiPassed,
      });
      onDone();
    } catch (err) {
      onError(err);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-light-border pt-4 dark:border-dark-border">
      <select
        value={decision}
        onChange={(e) => setDecision(e.target.value as typeof decision)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      >
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="needs_more_info">Needs more info</option>
      </select>
      {isT3 && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={coiPassed} onChange={(e) => setCoiPassed(e.target.checked)} />
          Conflict-of-interest check passed (required for T3 community verification)
        </label>
      )}
      <textarea
        required
        placeholder="Reasoning (internal + summarized publicly)"
        value={reasoning}
        onChange={(e) => setReasoning(e.target.value)}
        rows={3}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Submit decision'}
      </button>
    </form>
  );
}
