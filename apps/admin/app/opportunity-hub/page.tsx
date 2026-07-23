'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth, handleAdminApiError } from '@/lib/use-require-auth';
import {
  listOpportunityCampaigns,
  getOpportunityCampaign,
  openOpportunityCampaign,
  runOpportunityDraw,
  type OpportunityCampaignSummary,
  type OpportunityCampaignDetail,
} from '@/lib/api';

// WEI-DEC-0003 / Article IX, LOCKED: "Applications. Never bidding." Random Draw winners are
// chosen by a server-side CSPRNG (see apps/api's OpportunityHubService.runRandomDraw) — this UI
// can only trigger the draw, never choose or influence who wins.
export default function OpportunityHubPage() {
  const token = useRequireAuth();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<OpportunityCampaignSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [detail, setDetail] = useState<OpportunityCampaignDetail | null>(null);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (!token) return;
    reload();
  }, [token]);

  function reload() {
    if (!token) return;
    listOpportunityCampaigns(token)
      .then(setCampaigns)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  function handleExpand(campaignId: string) {
    if (!token) return;
    if (expanded === campaignId) {
      setExpanded(null);
      setDetail(null);
      return;
    }
    setExpanded(campaignId);
    getOpportunityCampaign(token, campaignId)
      .then(setDetail)
      .catch((err) => setError(handleAdminApiError(err, router)));
  }

  async function handleOpen(campaignId: string) {
    if (!token) return;
    setActing(true);
    try {
      await openOpportunityCampaign(token, campaignId);
      reload();
    } catch (err) {
      setError(handleAdminApiError(err, router));
    } finally {
      setActing(false);
    }
  }

  async function handleDraw(campaignId: string) {
    if (!token) return;
    setActing(true);
    try {
      await runOpportunityDraw(token, campaignId);
      reload();
      if (expanded === campaignId) {
        getOpportunityCampaign(token, campaignId)
          .then(setDetail)
          .catch((err) => setError(handleAdminApiError(err, router)));
      }
    } catch (err) {
      setError(handleAdminApiError(err, router));
    } finally {
      setActing(false);
    }
  }

  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Opportunity Hub</h1>
      <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">
        Applications only — never bidding (WEI-DEC-0003 / Article IX). Random Draw winners are
        chosen by a server-side random draw, not by anyone here.
      </p>

      {error && <p className="mt-4 text-sm text-semantic-danger">{error}</p>}
      {campaigns?.length === 0 && <p className="mt-6 text-light-text-muted dark:text-dark-text-muted">No campaigns yet.</p>}

      <ul className="mt-6 space-y-3">
        {campaigns?.map((c) => (
          <li key={c.id} className="rounded-md border border-light-border p-4 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                  {c.category} · {c.selectionMethod} · {c.status} · {c._count.applications} applicants ·{' '}
                  {c.slotsAvailable} slots
                </p>
              </div>
              <div className="flex gap-2">
                {c.status === 'draft' && (
                  <button
                    onClick={() => handleOpen(c.id)}
                    disabled={acting}
                    className="rounded-md border border-light-border px-3 py-1.5 text-sm disabled:opacity-50 dark:border-dark-border"
                  >
                    Open
                  </button>
                )}
                {c.status === 'open' && c.selectionMethod === 'random_draw' && (
                  <button
                    onClick={() => handleDraw(c.id)}
                    disabled={acting}
                    className="rounded-md bg-accent-default px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                  >
                    Run draw
                  </button>
                )}
                <button
                  onClick={() => handleExpand(c.id)}
                  className="rounded-md border border-light-border px-3 py-1.5 text-sm dark:border-dark-border"
                >
                  {expanded === c.id ? 'Close' : 'View applicants'}
                </button>
              </div>
            </div>
            {expanded === c.id && detail && (
              <ul className="mt-4 space-y-2 border-t border-light-border pt-4 dark:border-dark-border">
                {detail.applications.length === 0 && (
                  <p className="text-sm text-light-text-muted dark:text-dark-text-muted">No applicants yet.</p>
                )}
                {detail.applications.map((a) => (
                  <li key={a.id} className="rounded-md border border-light-border p-3 text-sm dark:border-dark-border">
                    <p className="font-medium">{a.account.displayName}</p>
                    <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                      {a.status} · eligible: {a.hasNonMonetaryEligibilityPath ? 'yes' : 'no'} ·{' '}
                      {a.nonMonetaryEligibilityReasons.join(', ') || 'no reasons given'}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
