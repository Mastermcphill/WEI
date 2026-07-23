'use client';

import Link from 'next/link';
import { useRequireAuth } from '@/lib/use-require-auth';

const CARDS = [
  { href: '/verification', title: 'Verification Queue', desc: 'Cases waiting for a verification decision (Volume 2 Part A).' },
  { href: '/fraud-reports', title: 'Fraud Reports', desc: 'Open/reviewing reports awaiting triage or appeal (Volume 2 Part C).' },
  { href: '/risk-engine', title: 'Risk Engine', desc: 'Detection-only flags — every one needs a human resolution (Volume 1.2 §2).' },
  { href: '/leaderboards', title: 'Leaderboards', desc: 'Trigger monthly recompute for category, Circle, and Recognition Wall leaderboards.' },
  { href: '/coop-pools', title: 'Co-op Pools', desc: 'Form pools, manage dropouts/standby, grant paid-in threshold exceptions (Volume 1.1 §11). Phase 4 lane, admin tooling only.' },
  { href: '/opportunity-hub', title: 'Opportunity Hub', desc: 'Open campaigns and run Random Draw selections — applications only, never bidding (WEI-DEC-0003).' },
  { href: '/decision-register', title: 'Decision Register', desc: 'Read the full founder decision history (Volume 2 Part F) — public data, admin-convenient view.' },
];

export default function AdminHomePage() {
  const token = useRequireAuth();
  if (!token) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-md border border-light-border p-4 hover:border-accent-default dark:border-dark-border"
          >
            <h2 className="font-medium">{c.title}</h2>
            <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
