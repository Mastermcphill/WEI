'use client';

import { useEffect, useState } from 'react';
import { useRequireAuth } from '@/lib/use-require-auth';
import { listDecisions, type FounderDecision } from '@/lib/api';

// Public data (Volume 2 Part F — Article III/V transparency), but this app requires login like
// every other admin page for a consistent internal-tool experience.
export default function DecisionRegisterPage() {
  const token = useRequireAuth();
  const [decisions, setDecisions] = useState<FounderDecision[] | null>(null);

  useEffect(() => {
    if (!token) return;
    listDecisions().then(setDecisions);
  }, [token]);

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Decision Register</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Append-only (Volume 2 Part F) — revisiting a decision creates a new entry, never an edit.
      </p>
      <ul className="mt-6 space-y-4">
        {decisions?.map((d) => (
          <li key={d.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <p className="text-xs font-mono text-light-text-muted dark:text-dark-text-muted">{d.id}</p>
            <h2 className="mt-1 font-medium">{d.title}</h2>
            <p className="mt-1 text-xs uppercase text-light-text-muted dark:text-dark-text-muted">
              {d.status} · {d.tier.replace(/_/g, ' ')}
            </p>
            <p className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">{d.decision}</p>
            <p className="mt-2 text-xs text-light-text-faint dark:text-dark-text-faint">
              Affects: {d.affectedModules.join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
