# WEI Web

Next.js (App Router) donor-facing web app. A thin client over `apps/api` (Volume 3 §1) — no
business logic lives here that isn't already enforced by the API; this app trusts the API's
responses and doesn't re-derive things like priority bands or discoverability itself.

## What's here

```
app/
  layout.tsx                 Root layout — header nav, Tailwind globals
  page.tsx                   Home — Trust Ledger snapshot + category nav (server component, public)
  cases/[lane]/page.tsx      Category browse (server component, public) — Vol.0 §7/Article VIII:
                              the ONLY place a case is discoverable from; no search box, ever
  cases/[lane]/[id]/page.tsx Case detail + ContributeForm
  login/, register/, set-pin/  Client components — auth forms, localStorage session
  circles/page.tsx           My Circles list + create form (client component, auth-gated)
  circles/[id]/page.tsx      Circle detail — member list, join/leave
  cases/new/page.tsx         Case submission form (client component, PIN-gated)
  leaderboards/page.tsx      Category/Recognition Wall/Circle rankings (server component, public)
  notifications/page.tsx    Notification list + mark-read + preference toggles (client, auth-gated)
lib/
  api.ts                     Typed fetch wrapper over the API — every network call goes through here
  auth-client.ts             localStorage token storage (see "known gap" below)
components/
  ContributeForm.tsx          PIN-gated donation form (Volume 1.2 §1) — sends the PIN via the
                               x-wei-pin header, never the JSON body
  LeaderboardOptIn.tsx        Opt in/out of appearing on leaderboards (client component, auth-gated)
  NotificationBadge.tsx       Nav-bar unread-count badge, polls every 30s (client, auth-gated)
tailwind.config.js            Pulls colors/spacing/radii from @wei/ui's tokens.ts at build time —
                               one palette, shared with future apps/admin and apps/mobile
```

## Circles

A Circle is a leaderboard affinity group (church/alumni/company giving as a unit, Vol.1 §10) —
**not** a fund pool; joining/creating/leaving never moves money, so none of it is PIN-gated,
unlike `ContributeForm`. Backed by the existing `CirclesController` (`POST /circles`, `GET
/circles/mine`, `GET /circles/:id`, `POST /circles/:id/join`, `DELETE /circles/:id/leave`).
Verified: both `/circles` routes render correctly (auth gate, member list, zero console errors)
with no API running. **Not verified**: an actual create/join/leave round trip against a live
backend — this dev environment has no Postgres/Redis instance running.

## Case submission

`/cases/new` is a PIN-gated client component, same shape as `ContributeForm`. Only Phase 1 lanes
(`medical`, `education`) are offered — the API rejects any other lane with a 400, so there's no
point letting the user pick one that'll fail. A submitted case starts as `pending_verification`
and does **not** appear in public browse until an admin verifies it; the success state says so
rather than redirecting to a (nonexistent-until-verified) live case page. `verificationTier` is
also a required field on the API's DTO — exposed here as a plain `<select>` since no
WEI_FOUNDATION doc specifies how a submitter should be guided toward the right tier; worth a
second look once that guidance exists. Verified: renders correctly (auth gate, zero console
errors) with no API running; the actual submit round trip is untested (no Postgres/Redis here).

## Leaderboards

`/leaderboards` is a server component (like the home page) hitting the three public, no-auth GET
routes: category (Phase 1 lanes only), Recognition Wall (all-time), and Circles (this month).
These are periodic snapshots computed by an admin trigger (`apps/admin`'s leaderboards page), not
real-time — there's no polling here. `LeaderboardOptIn` lets a logged-in donor opt in/out; there's
no GET endpoint for the *current* opt-in status, so it's two explicit action buttons with
per-click confirmation rather than a checkbox that would have to guess/lie about its initial
state. Each fetch is independently `.catch()`-wrapped so one lane failing (or the whole API being
unreachable) degrades to "No entries yet." per section instead of crashing the page — this was a
real bug caught during verification: the category-lane fetches weren't wrapped at first and threw
an uncaught server-side exception the moment the API was unreachable, unlike the other two
sections and the home page's own established pattern.

## Notifications

`/notifications` (list + mark-read + preference toggles) and the nav bar's `NotificationBadge`
are both built on the existing `GET /notifications`, `POST /:id/read`, `GET`/`PUT
/notifications/preferences` routes — no backend changes needed. In-app only: there's no push/
email/SMS delivery yet (Vol.3 §8 backlog), so the badge polls every 30s rather than subscribing to
anything real-time. The unread badge deliberately uses the neutral accent color, never an alarm/
red one (Vol.4 §2 — never optimize engagement through urgency), and the empty state reads
plain-factual rather than "You're missing out!" (Vol.0 §14). Preference toggles use
`NOTIFICATION_LABELS`/`NOTIFICATION_TYPES` straight from `@wei/contracts`, so a new notification
type added there shows up here with no further work. Verified: both `/notifications` (auth gate)
and the nav badge (absent when logged out) render correctly with zero console errors, no API
running. **Not verified**: the actual list/mark-read/preference-save round trip against live
data — no Postgres/Redis in this environment.

## Known gaps

- **Session storage is localStorage-only, no httpOnly cookie.** Fine for a first vertical slice,
  but XSS-exposed — replace with a proper server-side session (cookie + server component auth
  check) before this goes anywhere near production. Every auth-gated page here is a client
  component that checks `localStorage` after mount, which also means there's a flash of
  logged-out UI on first paint; a cookie-based approach would fix both problems together.
- **No password-reset/recovery flow** — matches the API, which doesn't have one either (Volume
  1.2 §1's four recovery methods aren't built on either side yet).
- **No "movement" indicator on leaderboard rows** — the API's `leaderboard_movement` notification
  type exists, but rank-delta ("moved up 3 spots") isn't exposed on the read endpoints, so this UI
  can't show it either without a new backend field or client-side diffing across two snapshots.

## Local setup

```
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at a running apps/api
npm install                   # from the monorepo root
npm run build --workspace=@wei/ui   # tailwind.config.js requires @wei/ui's dist/ to exist
npm run dev --workspace=@wei/web
```

Requires `apps/api` running against a real Postgres for anything beyond static rendering — the
home page's Trust Ledger stat grid degrades to an empty-state message if the API is unreachable
or has no snapshot yet, but the category/case pages will throw without a live API.
