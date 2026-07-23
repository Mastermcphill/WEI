import Link from 'next/link';
import { LANE_NAMES, PHASE_1_LANES, type LaneName } from '@wei/contracts';
import { CategoryIcon, type CategoryIconKey } from '@wei/ui';
import { getTrustLedger } from '@/lib/api';

// Every LaneName now has a designed glyph (Volume 4 §10, WEI-DEC-0006) — this map is a direct
// 1:1 with @wei/contracts' LANE_NAMES rather than a Partial, since there's no longer a
// legitimate lane that should render without an icon.
const LANE_ICONS: Record<LaneName, CategoryIconKey> = {
  medical: 'medical',
  education: 'education',
  housing: 'housing',
  food: 'food',
  business: 'business',
  agriculture: 'agriculture',
  emergency: 'emergency',
  innovation: 'innovation',
  everyday: 'everyday',
  community: 'community',
};

// Server component — the Trust Ledger is public and unconditionally transparent (Volume 0
// Article V), so no client-side auth check is needed to render it.
export default async function HomePage() {
  const snapshot = await getTrustLedger().catch(() => null);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-3xl font-semibold">We carry each other.</h1>
        <p className="mt-2 max-w-2xl text-light-text-secondary dark:text-dark-text-secondary">
          WE + I = Together, We Change Lives. A civic impact infrastructure platform — every naira
          is either in transit through a licensed processor or already at its destination.
          Nothing sits in a WEI-held balance.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Trust Ledger</h2>
        {snapshot ? (
          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Total members" value={snapshot.totalMembers.toLocaleString()} />
            <Stat label="Seeking help now" value={snapshot.activeSeekersCount.toLocaleString()} />
            <Stat label="Verified NGOs" value={snapshot.verifiedNgoCount.toLocaleString()} />
            <Stat label="Impact Fund balance" value={`₦${Number(snapshot.impactFundBalance).toLocaleString()}`} accent />
          </dl>
        ) : (
          <p className="mt-4 text-light-text-muted dark:text-dark-text-muted">
            No Trust Ledger snapshot yet — the nightly projection hasn&apos;t run.
          </p>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Browse by category</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {LANE_NAMES.map((lane) => {
            const isLive = (PHASE_1_LANES as readonly string[]).includes(lane);
            const iconKey = LANE_ICONS[lane];
            return (
              <Link
                key={lane}
                href={isLive ? `/cases/${lane}` : '#'}
                aria-disabled={!isLive}
                className={`flex items-center gap-2 rounded-pill border px-4 py-2 text-sm capitalize ${
                  isLive
                    ? 'border-accent-default text-accent-default hover:bg-accent-default hover:text-white'
                    : 'cursor-not-allowed border-light-border text-light-text-faint dark:border-dark-border dark:text-dark-text-faint'
                }`}
              >
                {iconKey && <CategoryIcon category={iconKey} size={18} color="currentColor" />}
                {lane.replace('_', ' ')}
                {!isLive && ' (coming soon)'}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-md border border-light-border p-4 dark:border-dark-border">
      <dt className="text-xs uppercase tracking-wide text-light-text-muted dark:text-dark-text-muted">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold ${accent ? 'text-gold' : ''}`}>{value}</dd>
    </div>
  );
}
