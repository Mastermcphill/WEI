'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getToken } from '@/lib/auth-client';
import { listMyCircles, createCircle, ApiError, type Circle } from '@/lib/api';

// Circles are a leaderboard affinity group (church/alumni/company giving as a unit, Vol.1 §10),
// not a fund pool — every route here requires auth but none of it is PIN-gated. All Circle
// routes require a JWT and the token only lives in client-side localStorage (see auth-client.ts),
// so this whole page is a client component rather than a server component fetching at request
// time, matching ContributeForm's pattern for other auth-gated content.
export default function CirclesPage() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setToken(getToken());
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    listMyCircles(token)
      .then(setCircles)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load your Circles.'))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setCreating(true);
    try {
      const circle = await createCircle(name, token);
      setCircles((prev) => [...prev, circle]);
      setName('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the Circle — try again.');
    } finally {
      setCreating(false);
    }
  }

  if (token === undefined || loading) {
    return <p className="text-sm text-light-text-muted dark:text-dark-text-muted">Loading…</p>;
  }

  if (!token) {
    return (
      <p className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
        <Link href="/login" className="text-accent-default hover:underline">
          Log in
        </Link>{' '}
        to see and create Circles.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">Circles</h1>
        <p className="mt-1 max-w-2xl text-sm text-light-text-secondary dark:text-dark-text-secondary">
          A Circle is a group — your church, alumni association, or company — whose combined giving
          ranks together on the leaderboard. Joining a Circle doesn&apos;t move any money.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">My Circles</h2>
        {circles.length === 0 ? (
          <p className="mt-3 text-sm text-light-text-muted dark:text-dark-text-muted">
            You&apos;re not part of any Circle yet.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {circles.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/circles/${c.id}`}
                  className="block rounded-md border border-light-border p-4 hover:border-accent-default dark:border-dark-border"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Start a Circle</h2>
        <form onSubmit={handleCreate} className="mt-3 flex max-w-md gap-2">
          <input
            type="text"
            required
            minLength={1}
            placeholder="Circle name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
          <button
            type="submit"
            disabled={creating}
            className="shrink-0 rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {creating ? 'Creating…' : 'Create'}
          </button>
        </form>
        {error && <p className="mt-2 text-sm text-semantic-danger">{error}</p>}
      </section>
    </div>
  );
}
