'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import {
  listCoopPools,
  getCoopPool,
  formCoopPool,
  transitionCoopMembership,
  type CoopPoolSummary,
  type CoopPoolDetail,
} from '@/lib/api';

// Co-op Pools is a Phase 4 lane (Volume 5 §4) not yet released to end users — this admin tooling
// exists so pools can be formed/managed ahead of that public release (Volume 1.1 §11: "Co-op
// Pool oversight — dropout/standby management, paid-in threshold exceptions, partner fulfillment
// disputes").
const TRANSITIONS: { to: string; label: string }[] = [
  { to: 'eligible_for_item', label: 'Grant threshold exception' },
  { to: 'received', label: 'Mark item received' },
  { to: 'dropped', label: 'Drop member' },
  { to: 'active', label: 'Promote to active' },
];

export default function CoopPoolsPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [pools, setPools] = useState<CoopPoolSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detail, setDetail] = useState<CoopPoolDetail | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!token) return;
    reloadPools();
  }, [token]);

  function reloadPools() {
    if (!token) return;
    listCoopPools(token)
      .then(setPools)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  function handleExpand(poolId: string) {
    if (!token) return;
    if (expanded === poolId) {
      setExpanded(null);
      setDetail(null);
      return;
    }
    setExpanded(poolId);
    getCoopPool(token, poolId)
      .then(setDetail)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  if (!token) return null;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Co-op Pools</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
        >
          {showForm ? 'Cancel' : 'Form new pool'}
        </button>
      </div>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Rotating group purchase — turn order is locked at formation and never changes.
      </p>

      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}

      {showForm && (
        <FormPoolForm
          token={token}
          onDone={() => {
            setShowForm(false);
            reloadPools();
          }}
          onError={(err) => setError(handleAdminApiError(err, router))}
        />
      )}

      {pools?.length === 0 && <p className="mt-6 text-light-text-muted dark:text-dark-text-muted">No pools yet.</p>}

      <ul className="mt-6 space-y-3">
        {pools?.map((p) => (
          <li key={p.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {p.category} · {p.priceTier}
                </p>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  {p._count.memberships} members · {p.targetCycleLength}-week cycle · formed{' '}
                  {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => handleExpand(p.id)}
                className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
              >
                {expanded === p.id ? 'Close' : 'View'}
              </button>
            </div>
            {expanded === p.id && detail && (
              <ul className="mt-4 space-y-2 border-t border-light-border pt-4 dark:border-dark-border">
                {detail.memberships.map((m) => (
                  <MembershipRow
                    key={m.id}
                    membership={m}
                    token={token}
                    onChanged={() => {
                      getCoopPool(token, p.id)
                        .then(setDetail)
                        .catch((err) => setError(handleAdminApiError(err, router)));
                    }}
                    onError={(err) => setError(handleAdminApiError(err, router))}
                  />
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MembershipRow({
  membership,
  token,
  onChanged,
  onError,
}: {
  membership: CoopPoolDetail['memberships'][number];
  token: string;
  onChanged: () => void;
  onError: (err: unknown) => void;
}) {
  const [acting, setActing] = useState(false);
  const [reason, setReason] = useState('');
  const [pendingTo, setPendingTo] = useState<string | null>(null);

  async function handleTransition(to: string) {
    if (!reason.trim()) {
      setPendingTo(to);
      return;
    }
    setActing(true);
    try {
      await transitionCoopMembership(token, membership.id, { to, reason });
      setReason('');
      setPendingTo(null);
      onChanged();
    } catch (err) {
      onError(err);
    } finally {
      setActing(false);
    }
  }

  return (
    <li className="rounded-md border border-light-border p-3 dark:border-dark-border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">
            #{membership.turnPosition} · {membership.account.displayName}
          </p>
          <p className="text-xs text-light-text-muted dark:text-dark-text-muted">
            {membership.status} · paid in {membership.paidInPct}%
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {TRANSITIONS.map((t) => (
          <button
            key={t.to}
            onClick={() => handleTransition(t.to)}
            disabled={acting}
            className="rounded-md border border-light-border px-2 py-1 text-xs disabled:opacity-50 dark:border-dark-border"
          >
            {t.label}
          </button>
        ))}
      </div>
      {pendingTo && (
        <div className="mt-2 flex gap-2">
          <input
            autoFocus
            placeholder="Reason (required)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="flex-1 rounded-md border border-light-border bg-transparent px-2 py-1 text-xs dark:border-dark-border"
          />
          <button
            onClick={() => handleTransition(pendingTo)}
            disabled={acting || !reason.trim()}
            className="rounded-md bg-accent-default px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
          >
            Confirm
          </button>
        </div>
      )}
    </li>
  );
}

function FormPoolForm({
  token,
  onDone,
  onError,
}: {
  token: string;
  onDone: () => void;
  onError: (err: unknown) => void;
}) {
  const [category, setCategory] = useState('');
  const [priceTier, setPriceTier] = useState('');
  const [targetCycleLength, setTargetCycleLength] = useState('');
  const [memberAccountIds, setMemberAccountIds] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await formCoopPool(token, {
        category,
        priceTier,
        targetCycleLength: Number(targetCycleLength),
        memberAccountIds: memberAccountIds
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onDone();
    } catch (err) {
      onError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-md border border-light-border p-4 dark:border-dark-border">
      <input
        required
        placeholder="Category (e.g. generator)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <input
        required
        placeholder="Price tier"
        value={priceTier}
        onChange={(e) => setPriceTier(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <input
        required
        type="number"
        min={1}
        placeholder="Target cycle length (weeks)"
        value={targetCycleLength}
        onChange={(e) => setTargetCycleLength(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <input
        required
        placeholder="Member account IDs, comma-separated, in turn order"
        value={memberAccountIds}
        onChange={(e) => setMemberAccountIds(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Forming…' : 'Form pool'}
      </button>
    </form>
  );
}
