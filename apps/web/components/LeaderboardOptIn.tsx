'use client';

import { useEffect, useState } from 'react';
import { getToken } from '@/lib/auth-client';
import { setLeaderboardOptIn, ApiError } from '@/lib/api';

// Opting out removes your existing entries from currently-active leaderboards and stops future
// ranking; it's a distinct switch from a donation's own visibility choice (Anonymous/Named/Public
// Champion) — you can be named on a receipt without being ranked. Client component since the
// token only lives in localStorage (see auth-client.ts).
//
// There's no GET endpoint for the current opt-in status, so this can't show a truthful
// checked/unchecked toggle — it's two explicit actions instead, with confirmation after each,
// rather than a state that would silently lie about what's actually saved.
export function LeaderboardOptIn() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [result, setResult] = useState<'in' | 'out' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setToken(getToken());
  }, []);

  if (token === undefined || !token) return null;

  async function handleSet(optIn: boolean) {
    setError(null);
    setSaving(true);
    try {
      await setLeaderboardOptIn(optIn, token!);
      setResult(optIn ? 'in' : 'out');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update your leaderboard preference.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
      <p className="text-light-text-secondary dark:text-dark-text-secondary">
        Choose whether your name appears on the leaderboards below.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => handleSet(true)}
          disabled={saving}
          className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Show my name
        </button>
        <button
          onClick={() => handleSet(false)}
          disabled={saving}
          className="rounded-md border border-light-border px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-dark-border"
        >
          Stay off leaderboards
        </button>
      </div>
      {result === 'in' && <p className="mt-2 text-sm text-accent-default">You&apos;re now eligible to appear on leaderboards.</p>}
      {result === 'out' && <p className="mt-2 text-sm text-light-text-muted dark:text-dark-text-muted">You&apos;ve been removed from active leaderboards.</p>}
      {error && <p className="mt-2 text-sm text-semantic-danger">{error}</p>}
    </div>
  );
}
