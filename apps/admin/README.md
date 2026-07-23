# WEI Admin

Next.js (App Router) internal dashboard. Single admin role at launch (Volume 3 §10) — every page
assumes one operator persona; the `Sidebar`'s link set is the natural place to start scoping by
role if that's ever split out (Verification Reviewer / Fraud Reviewer / Institution Manager).

## What's here

```
app/
  layout.tsx              Sidebar shell + Sora/Inter fonts (same setup as apps/web)
  login/                  Same email+password as the regular WEI login, then confirms admin
                           access by calling an admin-gated endpoint and checking for a 403
  page.tsx                Dashboard home — links out to each queue
  verification/           Verification queue (Volume 2 Part A) — list pending_verification
                           cases, inline decide form per case
  fraud-reports/          Fraud report triage + appeal (Volume 2 Part C)
  risk-engine/             Risk Engine flags (Volume 1.2 §2) — sweep trigger + resolve form.
                           Detection-only: nothing here has already banned/re-ranked anyone
  leaderboards/            Compute triggers for category/Circle/Recognition-Wall leaderboards
                           (Volume 1.1 §10) — not scheduled yet, admin-triggered for now
  coop-pools/              Form pools, manage member transitions (drop/receive/threshold
                           exception) — Volume 1.1 §11. Phase 4 lane, admin tooling only (see
                           "Backend additions" below)
  opportunity-hub/         Open campaigns, run Random Draw selections — Volume 1.2 §8 /
                           WEI-DEC-0003 ("Applications. Never bidding.")
  decision-register/       Read-only Decision Register view (Volume 2 Part F) — public data,
                           shown here for operator convenience
lib/
  api.ts                   Typed fetch wrapper — same shape as apps/web/lib/api.ts, wraps only
                            the admin-gated (+ a few supporting) endpoints this app needs
  auth-client.ts           localStorage token storage (same known gap as apps/web — see there)
  use-require-auth.ts      Shared hook: redirect to /login if no token; handleAdminApiError()
                            clears the session and redirects on any 403 from an admin-gated call
```

## Backend additions this app required

Two admin-only read endpoints didn't exist before this app was built, so they were added to
`apps/api` alongside it:
- `GET /cases/admin?status=` — the verification queue itself; `listOpenCasesByLane` only ever
  returns `funding_open` cases, which is the wrong status for a review queue.
- `GET /verification/fraud-reports?status=` — there was previously no way to list fraud reports
  at all, only to file/review/appeal one by id.

`coop-pools/` and `opportunity-hub/` each required a full new controller too:
- **Co-op Pools**: `CoopPoolsService` (form pool, transition membership, threshold check)
  existed with zero HTTP routes — the module's own comment says this is deliberate, since Co-op
  Pools is a Phase 4 lane (Volume 5 §4) not yet released to end users. Building admin oversight
  tooling ahead of that public release is a considered call, not an oversight — Volume 1.1 §11
  explicitly lists "Co-op Pool oversight (dropout/standby management, paid-in threshold
  exceptions, partner fulfillment disputes)" as an admin function, and admins plausibly need to
  form/manage pools before the lane goes live. New: `GET`/`POST /admin/coop-pools`,
  `GET /admin/coop-pools/:id`, `POST /admin/coop-pools/memberships/:id/transition` — all
  `AdminGuard`-gated, nothing reachable by a non-admin caller. Worth a second look before
  shipping, given it fronts an unreleased lane.
- **Opportunity Hub**: `selectRandomDrawWinners` existed on the service but took a
  caller-supplied `randomIndices: number[]` — exposing that directly to an admin UI would let
  someone hand-pick winners, violating WEI-DEC-0003's "never bidding" guardrail. Added
  `runRandomDraw` (generates indices server-side via `crypto.randomInt`, a proper Fisher-Yates
  partial shuffle, not `Math.random()`) plus list/detail reads, all wired as new
  `AdminGuard`-gated routes: `GET /opportunity-hub/campaigns`, `GET
  /opportunity-hub/campaigns/:id`, `POST .../open`, `POST .../draw`.

Verified: both new pages render the auth-redirect correctly (matches every other admin page's
`useRequireAuth` behavior), sidebar nav links added, zero console errors, with no API running.
**Not verified**: the actual pool-formation/membership-transition/campaign-open/draw round trip
against live data — no Postgres/Redis in this environment.

## Known gaps

- **The full sidebar nav renders on `/login` too**, since `Sidebar` lives in the root layout
  unconditionally rather than being skipped for the unauthenticated route. Functionally harmless
  (every link redirects straight back to `/login` via `useRequireAuth`), but worth a proper
  route-group split (`(auth)` vs `(dashboard)`) before this looks intentional rather than
  accidental.
- **No "am I admin" endpoint.** `verifyAdminAccess()` in `lib/api.ts` confirms admin access by
  calling the Risk Engine's flags list and checking for a 403 — works, but a dedicated
  `GET /auth/me` extension (or a claim in the JWT itself) would be more direct.
- **Session storage is localStorage-only**, same gap as `apps/web` — doubly worth fixing here
  first, since these sessions hold real moderation power (confirming fraud, fraud-flagging a
  case, resolving Risk Engine flags).
- **No institution partnership records UI** — Volume 1.1 §11 lists this as part of the Internal
  dashboard; no backend model or endpoint exists for it yet either (Institution accounts exist,
  but there's no "manage institution partnership" workflow). Unlike Co-op Pools/Opportunity Hub,
  this one needs new backend *data modeling*, not just new routes over an existing service —
  larger scope, not attempted yet.

## Local setup

```
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at a running apps/api
npm install                   # from the monorepo root
npm run build --workspace=@wei/ui
npm run dev --workspace=@wei/admin
```

Logging in requires an account with `Credential.adminRole` set — there's no self-service way to
grant that from this app; set it directly in the database for now (single admin role, Volume 3
§10 — no admin-role-management UI exists, deliberately, since there's only one role to grant).
