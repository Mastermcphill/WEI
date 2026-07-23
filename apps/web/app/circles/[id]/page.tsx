'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getToken, getAccountId } from '@/lib/auth-client';
import { getCircle, joinCircle, leaveCircle, ApiError, type CircleDetail } from '@/lib/api';

export default function CircleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [circle, setCircle] = useState<CircleDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(getToken());
  }, []);

  const reload = useCallback(() => {
    if (!token) return;
    getCircle(id, token)
      .then(setCircle)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(err instanceof ApiError ? err.message : 'Could not load this Circle.');
      });
  }, [id, token]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function handleJoin() {
    if (!token) return;
    setError(null);
    setBusy(true);
    try {
      await joinCircle(id, token);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not join this Circle.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    if (!token) return;
    setError(null);
    setBusy(true);
    try {
      await leaveCircle(id, token);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not leave this Circle.');
    } finally {
      setBusy(false);
    }
  }

  if (token === undefined) return null;

  if (!token) {
    return (
      <p className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
        <Link href="/login" className="text-accent-default hover:underline">
          Log in
        </Link>{' '}
        to view this Circle.
      </p>
    );
  }

  if (notFound) {
    return <p className="text-sm text-light-text-muted dark:text-dark-text-muted">Circle not found.</p>;
  }

  if (!circle) {
    return <p className="text-sm text-light-text-muted dark:text-dark-text-muted">Loading…</p>;
  }

  const accountId = getAccountId();
  const isMember = circle.memberships.some((m) => m.account.id === accountId);
  const isOwner = circle.ownerAccountId === accountId;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{circle.name}</h1>
        {isMember ? (
          !isOwner && (
            <button
              onClick={handleLeave}
              disabled={busy}
              className="rounded-md border border-light-border px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-dark-border"
            >
              Leave Circle
            </button>
          )
        ) : (
          <button
            onClick={handleJoin}
            disabled={busy}
            className="rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Join Circle
          </button>
        )}
      </header>

      {error && <p className="text-sm text-semantic-danger">{error}</p>}

      <section>
        <h2 className="text-lg font-semibold">Members ({circle.memberships.length})</h2>
        <ul className="mt-3 space-y-2">
          {circle.memberships.map((m) => (
            <li
              key={m.account.id}
              className="flex items-center gap-3 rounded-md border border-light-border p-3 dark:border-dark-border"
            >
              <span className="text-sm">{m.account.displayName}</span>
              {m.account.id === circle.ownerAccountId && (
                <span className="rounded-pill bg-light-bg-2 px-2 py-0.5 text-xs text-light-text-muted dark:bg-dark-bg-2 dark:text-dark-text-muted">
                  Owner
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
