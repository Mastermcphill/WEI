'use client';

import { useState } from 'react';
import Link from 'next/link';
import { getToken } from '@/lib/auth-client';
import { initializeContribution, ApiError } from '@/lib/api';

// Donations are PIN-gated (Volume 1.2 §1) — the form collects the PIN alongside amount/email and
// sends it via the x-wei-pin header (never the JSON body), matching apps/api's PinGuard contract.
export function ContributeForm({ caseId }: { caseId: string }) {
  const [amount, setAmount] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const token = typeof window !== 'undefined' ? getToken() : null;

  if (!token) {
    return (
      <p className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
        <Link href="/login" className="text-accent-default hover:underline">
          Log in
        </Link>{' '}
        to support this case.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await initializeContribution(caseId, { amount: Number(amount), email }, token!, pin);
      window.location.href = result.checkoutUrl;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong — try again.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-md border border-light-border p-4 dark:border-dark-border">
      <h3 className="font-medium">Support this case</h3>
      <input
        type="number"
        min={1}
        required
        placeholder="Amount (₦)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <input
        type="email"
        required
        placeholder="Email for your receipt"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      <input
        type="password"
        inputMode="numeric"
        pattern="\d{4}"
        maxLength={4}
        required
        placeholder="4-digit PIN"
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
      />
      {error && <p className="text-sm text-semantic-danger">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? 'Redirecting to checkout…' : 'Support This Case'}
      </button>
    </form>
  );
}
