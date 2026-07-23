'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PHASE_1_LANES, VERIFICATION_TIERS, type LaneName, type VerificationTier } from '@wei/contracts';
import { getToken } from '@/lib/auth-client';
import { submitCase, ApiError } from '@/lib/api';

// Case submission (POST /cases) is PIN-gated (Volume 1.2 §1), same as ContributeForm — the PIN
// goes via x-wei-pin, never the JSON body. Only Phase 1 lanes are offered (Volume 5 §4): the API
// rejects any other lane with a 400, so there's no point letting the user pick one that'll fail.
// A submitted case starts as pending_verification and does NOT appear in public browse until an
// admin verifies it — this form's success state reflects that, not a live case page.
export default function NewCasePage() {
  const router = useRouter();
  const [laneName, setLaneName] = useState<LaneName>(PHASE_1_LANES[0] ?? 'medical');
  const [verificationTier, setVerificationTier] = useState<VerificationTier>('T3_community');
  const [storySituation, setStorySituation] = useState('');
  const [storyNeed, setStoryNeed] = useState('');
  const [storyAfter, setStoryAfter] = useState('');
  const [storyAboutMe, setStoryAboutMe] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const token = typeof window !== 'undefined' ? getToken() : null;

  if (!token) {
    return (
      <p className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
        <Link href="/login" className="text-accent-default hover:underline">
          Log in
        </Link>{' '}
        to submit a case.
      </p>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg space-y-3">
        <h1 className="text-2xl font-semibold">Case submitted</h1>
        <p className="text-light-text-secondary dark:text-dark-text-secondary">
          Your case is now pending verification. It won&apos;t appear publicly until it&apos;s
          been reviewed — we&apos;ll let you know once that&apos;s done.
        </p>
        <Link href="/" className="text-sm text-accent-default hover:underline">
          Back to Trust Ledger
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitCase(
        {
          laneName,
          verificationTier,
          storySituation,
          storyNeed,
          storyAfter,
          storyAboutMe: storyAboutMe || undefined,
          goalAmount: Number(goalAmount),
        },
        token!,
        pin,
      );
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your case — try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">Submit a case</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Tell us your situation. A verifier will review this before it&apos;s visible to anyone.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <label className="block text-sm">
          Category
          <select
            value={laneName}
            onChange={(e) => setLaneName(e.target.value as LaneName)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          >
            {PHASE_1_LANES.map((lane) => (
              <option key={lane} value={lane}>
                {lane.replace('_', ' ')}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          How should this be verified?
          <select
            value={verificationTier}
            onChange={(e) => setVerificationTier(e.target.value as VerificationTier)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          >
            {VERIFICATION_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier.replace('_', ' — ')}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          Your situation
          <textarea
            required
            minLength={1}
            rows={3}
            placeholder="What's going on right now?"
            value={storySituation}
            onChange={(e) => setStorySituation(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        <label className="block text-sm">
          What you need
          <textarea
            required
            minLength={1}
            rows={3}
            placeholder="What kind of help would change this?"
            value={storyNeed}
            onChange={(e) => setStoryNeed(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        <label className="block text-sm">
          What this changes
          <textarea
            required
            minLength={1}
            rows={3}
            placeholder="What happens once this is funded?"
            value={storyAfter}
            onChange={(e) => setStoryAfter(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        <label className="block text-sm">
          A bit about you <span className="text-light-text-faint dark:text-dark-text-faint">(optional)</span>
          <textarea
            rows={2}
            value={storyAboutMe}
            onChange={(e) => setStoryAboutMe(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        <label className="block text-sm">
          Goal amount (₦)
          <input
            type="number"
            min={1}
            required
            value={goalAmount}
            onChange={(e) => setGoalAmount(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        <label className="block text-sm">
          4-digit PIN
          <input
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="mt-1 w-full rounded-md border border-light-border bg-transparent px-3 py-2 text-sm dark:border-dark-border"
          />
        </label>

        {error && <p className="text-sm text-semantic-danger">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-accent-default px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? 'Submitting…' : 'Submit case'}
        </button>
      </form>
    </div>
  );
}
