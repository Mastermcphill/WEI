# WEI API

NestJS modular monolith implementing `WEI_FOUNDATION/Volume-3-Technical/Volume-3-Technical-Architecture.md`.
One backend, shared by the web and mobile clients (Vol.3 §1) — nothing in this repo should ever
grow a second, mobile-specific business-logic path. Part of the `D:\WEI` monorepo — see the root
`README.md` for the overall layout and a provenance note on what was adapted from prior projects.

## What's here

```
prisma/schema.prisma        Full data model: Volume 3 §2 core entities + Credential/RefreshSession
                             (auth+PIN), FounderDecision (Decision Register), RiskFlag (Risk
                             Engine), OpportunityCampaign/Application, AdRevenueEntry/ImpactFundEntry
docs/is_discoverable.sql    DB-layer enforcement of is_discoverable (Volume 3 §4) — apply as a
                             raw migration after the initial Prisma migration
docs/no_custody_audit.md    Living non-custody compliance check (Vol.0 §12) — re-run after any
                             schema change touching money-adjacent models
src/common/                 PrismaService, EventBusService, RedisService, IdempotencyService,
                             AdminGuard, PinService, PinGuard — the things every module shares
src/modules/
  auth/                      Registration/login/JWT + session revocation + PIN step-up (§ below)
  identity/                  Account, Reputation. GET /v1/accounts/:id (RLS-scoped public profile)
  discoverability/            withAccountContext() — the RLS session-variable transaction wrapper
                               every viewer-scoped Account query must go through
  cases/                      Case, FundingLane, CaseUpdate. POST/GET /v1/cases — eligibility gate
                               + priority band (Vol.2 Part B)
  verification/               Institution, VerificationRecord, FraudReport, Appeal (Vol.2 Parts A/C)
  funding/                    Contribution, ProcessorSubAccount, Payout, Korapay integration
                               (init/verify/refund/disburse + webhook) — money never sits at WEI (Vol.0 §12)
  coop-pools/                 CoopPool, CoopMembership, CoopCompletionRecord (Vol.1.1 §17) — Phase 4,
                               not yet public; membership status changes go through an explicit
                               transition guard (see § below)
  trust-ledger/               TrustLedgerSnapshot — nightly projection, never hand-edited (Vol.0 §10)
  opportunity-hub/            OpportunityCampaign/Application (Vol.1.2 §8) — replaces Auctions,
                               Random Draw eligibility guardrail enforced in code (WEI-DEC-0003)
  impact-fund/                AdRevenueEntry/ImpactFundEntry (Vol.1.2 §9) — atomic 50/50 ad-revenue split
  decision-register/          FounderDecision (Vol.2 Part F) — append-only, seeded with 5 entries
  risk-engine/                RiskFlag + 4 pure detectors (Vol.1.2 §2) — detection-only, admin-resolved
  notifications/               Notification, NotificationPreference (Vol.1.1 §16, Vol.4 §7) — the
                                nine closed mechanics, in-app delivery only; three are wired to real
                                triggers (see § below), the rest need a scheduler
  circles/                     Circle, CircleMembership (Vol.1.1 §10) — membership itself is the
                                leaderboard opt-in for Circle activity, no separate toggle
  leaderboards/                Leaderboard, LeaderboardEntry (Vol.1.1 §10) — category/monthly,
                                Circle/monthly, all-time Recognition Wall; closes the leaderboard/
                                circle branch of is_discoverable that was a placeholder since the
                                first backend session (see docs/is_discoverable.sql)
```

Push/email/SMS delivery channels aren't built — `Notification` rows are read via the API, not
pushed to a device. Add a channel when a provider is chosen, following the same module shape.

## Live HTTP routes (all under `/v1`)

| Route | Auth | Notes |
|---|---|---|
| `POST /auth/register` | none | email + password + PIN(later) + displayName + accountType + optional dateOfBirth; accepts `x-wei-device-id` header |
| `POST /auth/login` | none | returns a bearer JWT tied to a revocable `RefreshSession`; accepts `x-wei-device-id` header |
| `POST /auth/pin` | required | sets/changes the 4-digit PIN (Vol.1.2 §1) |
| `POST /auth/logout` | required | revokes the current session immediately (§ below) |
| `GET /auth/me` | required | own full profile, including verification status |
| `GET /accounts/:id` | optional | RLS-scoped — returns null if the account doesn't exist *or* isn't discoverable to this viewer; the two are indistinguishable on purpose (Vol.0 §7) |
| `POST /cases` | required + PIN | submit a case; rejected if the lane's `is_released` is false |
| `GET /cases/lane/:lane` | none | category browse view — only `funding_open` cases in a released lane, ordered by priority band; no free-text search parameter exists here, and none should be added (Vol.0 §7) |
| `GET /cases/:id` | none | full case detail + updates |
| `POST /cases/:id/updates` | required | case-owner only |
| `POST /cases/:caseId/fraud-reports` | required | any authenticated user may report a case |
| `POST /verification/cases/:caseId/decide` | admin | verification decision (Vol.2 Part A) |
| `POST /verification/fraud-reports/:id/review` | admin | confirm/dismiss a fraud report — fraud-flags the case if confirmed |
| `POST /verification/fraud-reports/:id/appeal` | admin | appeal decision; reviewer must differ from the original |
| `POST /cases/:caseId/contributions/initialize` | required + PIN | starts a Korapay checkout for a donation to a case |
| `POST /webhooks/korapay` | signature-verified | credits a Contribution once Korapay confirms payment; idempotent on `processorTransactionRef` |
| `GET /trust-ledger/latest` | none | public aggregate counters, including `impactFundBalance` |
| `POST /opportunity-hub/campaigns` | required | partner org creates a campaign (starts in `draft`) |
| `POST /opportunity-hub/campaigns/:id/apply` | required | Random Draw campaigns hard-reject an application with no non-monetary eligibility reason |
| `GET /decision-register` / `GET /decision-register/:id` | none | public — governance reasoning stays visible even though individual cases don't |
| `POST /risk-engine/sweep` | admin | runs all 4 detectors, upserts flags (idempotent per signal) |
| `GET /risk-engine/flags` | admin | defaults to `open`; pass `?status=` for others |
| `POST /risk-engine/flags/:id/resolve` | admin | the only place a `RiskFlag` is ever written to after creation |
| `GET /notifications` | required | own notifications, newest first; `?unreadOnly=true` to filter |
| `POST /notifications/:id/read` | required | scoped to the caller's own account — can't mark another account's notification read |
| `GET /notifications/preferences` | required | all 9 types with effective enabled/disabled (override or default) |
| `PUT /notifications/preferences` | required | `{ type, enabled }` — sets one override |
| `POST /circles` | required | creates a Circle; creator is automatically the first member |
| `GET /circles/mine` / `GET /circles/:id` | required / none | own Circles, or one Circle with its member list |
| `POST /circles/:id/join` / `DELETE /circles/:id/leave` | required | owner can't leave (transfer or delete instead) |
| `GET /leaderboards/category/:lane` | none | current month by default |
| `GET /leaderboards/recognition-wall` / `GET /leaderboards/circles` | none | all-time / current month |
| `POST /leaderboards/{category/:lane,recognition-wall,circles}/compute` | admin | recomputes and replaces all entries in one transaction |
| `PUT /leaderboards/opt-in` | required | `{ optIn: false }` deletes this account's direct entries immediately, re-hiding it |

## Auth design notes

Login model (email + password + PIN) is a real WEI_FOUNDATION decision now — Volume 1.2 §1,
Decision Register WEI-DEC-0001. Credentials live in their own `Credential` table, never on
`Account`, so a careless `select` on Account can't leak a password hash or PIN hash — same
discipline Volume 0 §3 requires for legal name/BVN-NIN.

**Session revocation** (adapted from a prior project's design, see root README provenance note):
every login creates a `RefreshSession` row and embeds its id as the JWT's `sid` claim.
`JwtStrategy.validate()` checks that session on every request (`session-revocation.ts`'s pure
`isRefreshSessionActiveForAccount` function) — so `POST /auth/logout` takes effect on the very
next request instead of waiting out `JWT_EXPIRES_IN`.

**PIN step-up** (`pin.service.ts`, `guards/pin.guard.ts`, WEI-DEC-0005): Volume 1.2 §1's two-tier
friction model — login authenticates a browsing session, sensitive actions additionally require
the PIN via an `x-wei-pin` header, verified fresh on every request (no cached "PIN session").
Applied to case submission and contribution-initialize so far; apply to the rest of Volume 1.2
§1's list (password change, profile edit, account deletion, recovery settings) as those endpoints
get built.

`DiscoverabilityService.withAccountContext(viewerAccountId, fn)` opens a Prisma transaction, sets
the `app.current_account_id` session variable via `set_config()` (parameterized — never string
interpolation), and runs `fn` inside it. Every query that reads `Account` rows on behalf of a
specific viewer **must** go through this, or the RLS policies in `docs/is_discoverable.sql` never
get a viewer to check against and effectively pass wide open. `IdentityService.getPublicProfile`
is the reference example — copy its shape for any new viewer-scoped Account read.

`OptionalJwtAuthGuard` populates `req.user` when a valid token is present but never blocks the
request — used wherever anonymous viewing is legitimate (public case pages, org profiles), since
Volume 1's visibility matrix treats "no viewer" as a valid viewer context, not an error.

`AdminGuard` checks `Credential.adminRole` against `@wei/contracts`' `ADMIN_ROLES` — single admin
role at launch (Volume 3 §10), but shaped to support per-role checks once roles are split out.

## Money-movement design notes

**Korapay** (`modules/funding/providers/korapay.provider.ts`) implements charge init, charge
verify, refund, single-disbursement, and HMAC-SHA256 webhook signature verification with
`timingSafeEqual` — adapted from a prior project's implementation of the same processor. The
webhook controller (`funding.controller.ts`) verifies the signature before touching the body at
all; an unverified webhook is rejected outright.

**Idempotency, two layers:**
1. `Contribution.processorTransactionRef` has a DB unique constraint — `FundingService.recordContribution`
   catches the resulting `P2002` error and returns the existing row instead of erroring, so a
   duplicate Korapay webhook delivery can never double-credit a case. This is the real guarantee.
2. `IdempotencyService` (Redis-backed, pattern adapted from a prior Python project) is available
   for wrapping other money-mutating endpoints in a request-level lock + replay cache. It degrades
   to "always run the handler" if Redis is unreachable — it's a UX/performance layer on top of
   guarantee #1, never the only guard.

**Co-op Pool membership transitions** (`coop-pools.service.ts`) go through a single
`transitionMembership()` method validated against an explicit `ALLOWED_TRANSITIONS` table
(pattern adapted from a prior project's escrow state machine) — same-state calls are a no-op,
illegal transitions throw, every real transition emits a domain event. A dropout automatically
promotes the next standby member into the vacated slot (Vol.1.1 §17).

**WEI Impact Fund** (`impact-fund.service.ts`, Vol.1.2 §9): `recordAdRevenue()` creates an
`AdRevenueEntry` and its `ImpactFundEntry` (exactly 50% of the amount) in a single interactive
transaction — structurally impossible to record ad revenue without the split happening. No
Advertising System exists yet to call this; it's the accounting primitive underneath one.

**Opportunity Hub Random Draw guardrail** (`opportunity-hub.service.ts`, WEI-DEC-0003 / Article
IX, LOCKED): `apply()` hard-rejects a Random Draw application with an empty
`nonMonetaryEligibilityReasons` array. `selectRandomDrawWinners()` only draws from applications
that already passed that check — this is the one rule in the module that must never gain an
admin override.

**Risk Engine** (`risk-engine.service.ts`, Vol.1.2 §2): `runDetectionSweep()` runs four pure
detector functions (shared-device via `RefreshSession.deviceId`, name-similarity via edit
distance, shared-date-of-birth, shared-payout-destination via `Payout.caseId`) and upserts
`RiskFlag` rows, deduped by `(type, sorted relatedAccountIds)` so re-running a sweep never
spams the queue. **Nothing in this service mutates `is_discoverable`, `Reputation`, a `Case`
status, or a payment** — `resolveFlag()` (admin-only) is the sole place a flag is ever written to
after creation. Not yet wired to a scheduler; triggered via an admin `POST /risk-engine/sweep` in
the meantime.

**Event bus** (`common/events/event-bus.service.ts`) always writes to the append-only
`domain_events` table first — that's the durable source of truth every audit claim in
WEI_FOUNDATION rests on. It then best-effort publishes the same event to a Redis Stream
(`wei:domain-events`, shape adapted from a prior project's `DomainEvent` convention) for future
async consumers (notifications, Trust Ledger projection); this publish degrades silently on
failure and must never be treated as a source of truth by a future consumer.

**Decision Register** (`decision-register.service.ts`, Vol.2 Part F): `FounderDecision` is
append-only by convention (`log()` throws on a duplicate id; `supersede()` only ever sets a
forward pointer, never edits the original row). Seeded with WEI-DEC-0001 through WEI-DEC-0005 in
`prisma/seed.ts` — that seed is a mirror of Volume 2 Part F, not an independent source; if they
ever drift, the volume document wins.

**Notifications** (`notifications.service.ts`, Vol.1.1 §16, Vol.4 §7): nine closed mechanics,
type-checked against `@wei/contracts`' `NOTIFICATION_TYPES` — `send()` can't be called with an
ad-hoc type string. Every send checks `NotificationPreference` first (falling back to
`NOTIFICATION_DEFAULT_ENABLED`, deliberately skewed toward OFF for ambient mechanics per Volume 4
§7) and silently no-ops if the recipient opted out — an opted-out notification is never created
then hidden. Two mechanics are wired to real triggers, called synchronously (no event-bus
consumer/worker exists yet, same as every other cross-module trigger in this codebase):
- `CasesService.postUpdate` → notifies every distinct contributor to that case (`case_update_posted`).
- `FundingService.recordContribution` → `maybeCelebrateMilestones()` checks 50/75/90/100% crossings
  against `Case.milestonesFired` (dedup guard, so repeat contributions after a milestone don't
  re-fire it) and notifies the case owner + supporters (`milestone_celebration`).

- `LeaderboardsService.notifyMovement()` (triggered by a leaderboard compute, not a request) →
  compares each newly-computed entry's rank against the same account's rank the previous period
  and notifies on any change or new entry (`leaderboard_movement`).

The other six mechanics (daily snapshot, giving streaks, today's priority case, circle activity,
weekly recap, category alerts) are defined in the type/preference system but have no trigger yet
— all need a scheduler (Volume 3 §8 backlog); circle activity also needs its own aggregation
logic beyond what `LeaderboardsService.computeCircleLeaderboard` does.

**Leaderboards & Circles** (`leaderboards.service.ts`, `circles.service.ts`, Vol.1.1 §10):
`LeaderboardsService.compute*` methods delete-and-recreate ALL of a leaderboard's entries in one
transaction — never a partial update, so a reader never sees stale ranks mixed with fresh ones.
Category/Recognition-Wall computation only counts `Contribution`s with `visibilityChoice IN
(named, public_champion)` from `leaderboardOptIn = true` accounts — an anonymous donation never
contributes to a public total. Circle totals count all current members' giving regardless of
individual visibility, since the entry only ever exposes the Circle-level sum (membership itself
is the opt-in). Opting out (`optOut()`) deletes the account's direct entries immediately, which
fires the DB trigger that re-hides the profile — see the `docs/is_discoverable.sql` update below.

## What's stubbed, not implemented

- **Leaderboard/Circle compute scheduling** — `POST /leaderboards/.../compute` is admin-triggered,
  not automatic. A real deployment needs a monthly cron calling it per released lane plus the
  Recognition Wall and Circle leaderboard (Volume 3 §8 backlog, same as the Risk Engine sweep).
- **Async event consumers** — nothing reads from `wei:domain-events` yet; Trust Ledger projection
  and reputation recalculation still need a worker process. The Risk Engine sweep and seven of
  the nine notification mechanics also need a scheduler once one exists — the two that are wired
  (`case_update_posted`, `milestone_celebration`) fire synchronously from the triggering request
  instead, which works today but won't scale past a handful of supporters per case forever.
- **Team Accounts / org RBAC, video hosting for Impact Media Centre, Trust Levels display tiers**
  — documented in Volume 1.2 but not built this session (explicit founder decisions: build later).
- **Password reset, email verification, rate limiting, refresh-token rotation** — not built.
  `RefreshSession.rotatedTo` exists in the schema for when rotation is added, but nothing writes
  to it yet. Do not treat `/auth/register` and `/auth/login` as production-hardened.
- **PIN change re-auth** — `POST /auth/pin` doesn't require the *old* PIN to set a new one (only
  a valid session). Flagged as a known gap in the controller's own comment.
- **Risk Engine remaining signals** — profile-picture similarity (needs perceptual hashing),
  behavioral/IP anomalies, mass-voting detection (no voting system exists yet). See Volume 1.2
  §2's "Not yet built" note.
- **Device sessions** — a prior project this auth design was adapted from also tracks a
  per-device session for "sign out this device only." Not ported — WEI's `RefreshSession` is
  per-login, and `deviceId` is recorded only for Risk Engine detection, not per-device revocation.

## Local setup

```
cp .env.example .env      # fill in DATABASE_URL, JWT_SECRET, and REDIS_URL at minimum
npm install                # from the monorepo root — installs all workspaces
npm run prisma:generate --workspace=@wei/api
npm run prisma:migrate --workspace=@wei/api    # create the initial migration
# then paste docs/is_discoverable.sql into the generated migration file, or apply it separately
npm run prisma:seed --workspace=@wei/api       # seeds funding lanes + the Decision Register
npm run dev --workspace=@wei/api
```

## Hard rules this codebase must never violate (carried from WEI_FOUNDATION)

- No table ever represents a WEI-held balance. If you're tempted to add one, re-read Volume 0 §12
  (Article IV) and `docs/no_custody_audit.md`.
- `is_discoverable` is never assigned from application code — only read, only through
  `DiscoverabilityService.withAccountContext`.
- `domain_events` is insert-only at the DB grant level, not just by convention.
- No global "search a person" endpoint, ever (Volume 0 §7/Article VIII, Volume 1.1 §4) —
  `GET /cases/lane/:lane` is intentionally the only browse endpoint and takes no free-text query parameter.
- Priority bands are published as `standard | in_review | high`, never as a raw numeric score,
  anywhere in an API response.
- Every `CoopMembership.status` write goes through `CoopPoolsService.transitionMembership` — no
  other code path may write that column directly.
- A `random_draw` Opportunity Hub application is never eligible on Co-op Pool participation alone
  (Article IX, WEI-DEC-0003) — this is a hard block in `OpportunityHubService.apply()`, not a
  configurable option.
- `RiskFlag` is written by detectors (create) and `resolveFlag` (update) only — never by anything
  that also mutates trust, ranking, visibility, or payment state in the same code path (Article VI).
- A category/Recognition-Wall leaderboard entry is never created from an `anonymous` Contribution
  or an account with `leaderboardOptIn = false` — this is checked in `LeaderboardsService`, not
  left to callers to get right.
