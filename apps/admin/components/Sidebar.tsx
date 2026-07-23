'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logomark } from '@wei/ui';
import { clearToken } from '@/lib/auth-client';

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/verification', label: 'Verification Queue' },
  { href: '/fraud-reports', label: 'Fraud Reports' },
  { href: '/risk-engine', label: 'Risk Engine' },
  { href: '/leaderboards', label: 'Leaderboards' },
  { href: '/coop-pools', label: 'Co-op Pools' },
  { href: '/opportunity-hub', label: 'Opportunity Hub' },
  { href: '/decision-register', label: 'Decision Register' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="flex w-56 flex-col border-r border-light-border p-4 dark:border-dark-border">
      <Link href="/" className="mb-8 flex items-center gap-2 font-display text-lg font-semibold">
        <Logomark size={28} />
        WEI Admin
      </Link>
      <nav className="flex flex-1 flex-col gap-1 text-sm">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-md px-3 py-2 ${
              pathname === l.href
                ? 'bg-accent-default text-white'
                : 'text-light-text-secondary hover:bg-light-bg-2 dark:text-dark-text-secondary dark:hover:bg-dark-bg-2'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <button
        onClick={() => {
          clearToken();
          router.push('/login');
        }}
        className="mt-4 rounded-md border border-light-border px-3 py-2 text-left text-sm dark:border-dark-border"
      >
        Log out
      </button>
    </aside>
  );
}
