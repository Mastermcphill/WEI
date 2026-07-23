'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { setPin, ApiError } from '@/lib/api';
import { getToken } from '@/lib/auth-client';

export default function SetPinPage() {
  const router = useRouter();
  const [pin, setPinValue] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.push('/login');
      return;
    }
    setToken(t);
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }
    if (!token) return;
    setSubmitting(true);
    try {
      await setPin(token, pin);
      router.push('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not set PIN — try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Set your PIN</h1>
      <p className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Your password gets you in; this 4-digit PIN is required for sensitive actions —
        donations, posting a request, and more.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input
          type="password"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          required
          placeholder="4-digit PIN"
          value={pin}
          onChange={(e) => setPinValue(e.target.value)}
          className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
        />
        <input
          type="password"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          required
          placeholder="Confirm PIN"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value)}
          className="w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
        />
        {error && <p className="text-sm text-semantic-danger">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Save PIN'}
        </button>
      </form>
    </div>
  );
}
