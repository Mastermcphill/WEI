import { notFound } from 'next/navigation';
import { LANE_NAMES } from '@wei/contracts';
import { getCase, ApiError } from '@/lib/api';
import { ContributeForm } from '@/components/ContributeForm';

export default async function CaseDetailPage({ params }: { params: Promise<{ lane: string; id: string }> }) {
  const { lane, id } = await params;
  if (!(LANE_NAMES as readonly string[]).includes(lane)) notFound();

  const c = await getCase(id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });

  const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Number(c.goalAmount)) * 100));

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <article className="space-y-6 md:col-span-2">
        <header>
          <h1 className="text-2xl font-semibold">{c.account.displayName}</h1>
          {c.account.generalLocation && (
            <p className="text-sm text-light-text-muted dark:text-dark-text-muted">{c.account.generalLocation}</p>
          )}
        </header>

        <Section title="My situation" text={c.storySituation} />
        <Section title="What I need" text={c.storyNeed} />
        <Section title="What this changes" text={c.storyAfter} />
        {c.storyAboutMe && <Section title="A bit about me" text={c.storyAboutMe} />}

        {c.updates.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold">Updates</h2>
            <ul className="mt-3 space-y-3">
              {c.updates.map((u) => (
                <li key={u.id} className="border-l-2 border-accent-default pl-3 text-sm">
                  <p>{u.text}</p>
                  <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                    {new Date(u.postedAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <aside className="space-y-4">
        <div className="rounded-md border border-light-border p-4 dark:border-dark-border">
          <div className="h-2 w-full overflow-hidden rounded-pill bg-light-bg-2 dark:bg-dark-bg-2">
            <div className="h-full bg-accent-default" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm">
            ₦{Number(c.raisedAmount).toLocaleString()} raised of ₦{Number(c.goalAmount).toLocaleString()} ({pct}%)
          </p>
        </div>
        <ContributeForm caseId={c.id} />
      </aside>
    </div>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 whitespace-pre-wrap text-light-text-secondary dark:text-dark-text-secondary">{text}</p>
    </section>
  );
}
