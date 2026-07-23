# WEI — Volume 3: Technical Architecture

**Backend · Frontend (Web + Mobile) · Data Model · Events · Security · Infrastructure**

- **Version:** 1.0 (locked)
- **Inherits:** Volume 0 (Constitution — esp. §3 Reconciling Principle, §12 Custody, §14 AI Engineering Constitution), Volume 1 (Profile/Visibility spec), Volume 2 (Verification & Governance).

> Every technical decision here is chosen against Volume 0 §14: when multiple valid solutions exist, pick the one that increases trust, clarity, auditability, privacy, fairness, resilience, and long-term sustainability — assuming tens of millions of users, not thousands.

---

## 1. System shape

One backend, two clients, one design system.

```
                        ┌─────────────────────┐
                        │   Web App (Next.js) │
                        └──────────┬──────────┘
                                   │
┌──────────────────┐    ┌─────────▼──────────┐    ┌──────────────────────┐
│ Mobile App        │───▶│   API Gateway /    │◀───│ Admin / Internal     │
│ (React Native)     │    │   BFF layer        │    │ Dashboard (web)      │
└──────────────────┘    └─────────┬──────────┘    └──────────────────────┘
                                   │
                    ┌──────────────┼──────────────────┐
                    ▼              ▼                  ▼
            ┌───────────┐  ┌───────────────┐  ┌───────────────────┐
            │ Core API   │  │ Event Bus      │  │ Payment Processor  │
            │ services   │  │ (async workers)│  │ adapter (Korapay) │
            │            │  │                │  │                    │
            └─────┬──────┘  └───────┬────────┘  └──────────┬─────────┘
                  │                  │                       │
                  ▼                  ▼                       ▼
            ┌───────────┐   ┌────────────────┐    ┌─────────────────────┐
            │ Postgres   │   │ Event Store /   │    │ Processor sub-accounts│
            │ (primary)  │   │ Audit Log        │    │ — never a WEI-held    │
            │            │   │ (append-only)    │    │ balance (Vol.0 §12)   │
            └───────────┘   └────────────────┘    └─────────────────────┘
```

**Why one backend, not separate mobile/web APIs:** a single source of truth for `is_discoverable`, verification status, and funding state is non-negotiable — two backends drift, and drift here means either a privacy leak or a trust-ledger inconsistency. Web and mobile are both thin clients over the same API.

### Stack (recommendation, not dogma)
- **Backend:** Node.js (NestJS) or equivalent typed, modular framework. Modular monolith at launch — not microservices. Microservices are a scaling answer to an organizational problem WEI doesn't have yet; a modular monolith with clean module boundaries (Identity, Cases, Funding, Verification, Reputation, Payments, Notifications) can be split later *along those same boundaries* without a rewrite.
- **Database:** PostgreSQL, single source of truth. Row-level security used for visibility scoping (see §4) rather than trusting application code alone.
- **Event bus:** Postgres-backed outbox → queue (e.g. Redis Streams or SQS-equivalent) is enough at launch; graduate to Kafka only when event volume genuinely demands it.
- **Web:** Next.js (SSR for public/discovery pages — SEO and speed for the Trust Ledger and category browse; the trust-building surfaces should load fast and rank).
- **Mobile:** React Native (single codebase, native modules for BVN/NIN capture, biometrics, push).
- **Search/browse (scoped, never global):** category-scoped indexes only — no cross-entity "search a person" index is ever built, enforcing Volume 0 §7 at the infrastructure level, not just the UI level.

---

## 2. Core data model

Field-level detail lives in Volume 1; this is the shape of the entities and how they relate. Every entity below carries `created_at`, `updated_at`, and is **never hard-deleted** — soft-delete + audit trail only (Volume 0 §10, "no hidden decisions").

### Identity & Accounts
```
Account
  id, account_type [individual|ngo|company|government|foundation|university|investor|marketplace_partner]
  identity_verification_status [unverified|pending|verified|rejected]   -- never rendered publicly (Vol.0 §3)
  legal_name_encrypted            -- backend-only, encrypted at rest
  display_name
  photo_url
  general_location
  is_discoverable  (COMPUTED, see §4 — never a manual field)
  reputation_score_id -> Reputation

Reputation
  account_id -> Account
  integrity, reliability, consistency, transparency, participation, accuracy   -- component scores
  composite_band [new|building|trusted|exemplary]   -- published as band, never raw score (Vol.2 Part B)
  event_log -> ReputationEvent[]   -- every change is event-sourced and reversible on appeal (Vol.2 Part C)
```

### Cases & Funding Lanes
```
FundingLane
  id, name [medical|education|housing|food|business|agriculture|emergency|innovation|everyday|community]
  is_released (bool)   -- launch-sequencing switch, Vol.0 "design whole, release lanes progressively"
  eligibility_rules_ref, verification_tier_default

Case
  id, account_id -> Account (requester), lane_id -> FundingLane
  status [draft|pending_verification|verified|funding_open|funded|closed|expired|withdrawn|fraud_flagged]
  verification_tier [T1_institution|T2_internal|T3_community|T4_innovation]
  institution_id -> Institution (nullable)
  story_situation, story_need, story_after, story_about_me   -- structured fields, Vol.1 §6
  goal_amount, raised_amount, currency
  urgency_flag (bool, Emergency lane only)
  priority_band [standard|in_review|high]   -- computed, never a raw score (Vol.2 Part B)
  discoverable_until   -- drives is_discoverable expiry when case closes (Vol.0 §7)

CaseUpdate
  id, case_id -> Case, text, photo_url (optional), posted_at
```

### Verification & Institutions
```
Institution
  id, name, type [hospital|school|supplier|government_agency]
  verified_payout_account_ref -> ProcessorSubAccount
  contact_ref, dispute_contact_ref

VerificationRecord
  id, case_id -> Case, tier, verifier_id (Account or Institution), decision, reasoning, decided_at
  conflict_of_interest_check_passed (bool)   -- Vol.2 Part A guardrail

FraudReport
  id, case_id -> Case, reported_by -> Account, reason, status [open|reviewing|confirmed|dismissed]
  reviewer_id, decision_reasoning, decided_at

Appeal
  id, subject_type [case|account], subject_id, original_decision_id
  reviewer_id (MUST differ from original decision's reviewer — Vol.2 Part C)
  outcome, decided_at
```

### Funding & Payments
```
Contribution
  id, contributor_account_id -> Account (nullable if anonymous), 
  target_type [case|category_fund|coop_pool|auction]
  target_id, amount, visibility_choice [anonymous|named|public_champion]
  processor_transaction_ref   -- never a WEI-held balance (Vol.0 §12)

ProcessorSubAccount
  id, owner_type [institution|marketplace_partner|coop_pool_cycle], processor_ref
  -- this is the ONLY place money "sits", and it sits at the PROCESSOR, not on WEI's books

Payout
  id, from_sub_account -> ProcessorSubAccount, to [institution|marketplace_partner|recipient_bank]
  amount, executed_at, audit_ref
```

### Co-op Pools (Vol.1 §17)
```
CoopPool
  id, category, price_tier, target_cycle_length, member_order (immutable once set)

CoopMembership
  id, pool_id -> CoopPool, account_id -> Account, turn_position, paid_in_amount, paid_in_pct
  status [active|eligible_for_item|received|dropped|standby]

CoopCompletionRecord
  account_id -> Account, cycles_completed, on_schedule_count, defaulted_count
  -- visible to self + current/prospective pool members only (Vol.1 §17), never platform-wide
```

### Trust Ledger (public aggregates — the one place radical transparency lives unconditionally)
```
TrustLedgerSnapshot
  id, period, total_members, active_seekers_count, verified_ngo_count,
  funded_this_period, cases_resolved_cumulative, ad_revenue, allocation_breakdown
  -- computed nightly from the event log; NEVER hand-edited (Vol.0 §10 "no hidden decisions")
```

---

## 3. Event-driven backbone

Every state change that affects trust, money, or visibility is an **event**, not just a row update. This is what makes the platform auditable by construction rather than by discipline.

Canonical events (non-exhaustive):
```
CaseSubmitted, CaseVerified{tier}, CaseFundingOpened, CaseFunded, CaseClosed,
ContributionMade, PayoutExecuted, FraudReportOpened, FraudConfirmed,
AppealDecided, ReputationChanged, CoopTurnReached, CoopItemDelivered,
DiscoverabilityChanged{account_id, reason}, LeaderboardRankChanged
```

- Events are **appended, never mutated** — the append-only Event Store is the audit trail referenced throughout Volume 2.
- `TrustLedgerSnapshot` and `CaseUpdate`-triggered notifications (Vol.1 §16 retention features) are **read-model projections** off this event stream, not separate sources of truth.
- `DiscoverabilityChanged` is emitted every time `is_discoverable` flips — this is what lets Volume 0 §7 ("nothing manual, nothing the user can forget to turn off") be *provable*, not just asserted.

---

## 4. `is_discoverable` — computed, enforced at the data layer

This is the single most safety-critical piece of logic in the system (Volume 0 §7, Volume 1 §4). It must not live only in application code, where one buggy endpoint could leak it.

- Implemented as a **generated/computed column or trigger-maintained field** in Postgres, recalculated on every relevant state change (case opens/closes, leaderboard period ends, account type changes) — not computed ad hoc per-request in the API layer.
- **Row-level security policies** on `Account` enforce that a non-owner query can only ever return rows where `is_discoverable = true`, scoped further by the query context (category, specific leaderboard, specific pool) per Volume 1 §4. The API layer's job is to *not need to be trusted* for this — the database refuses the row regardless of what the application code does.
- No endpoint, admin tool, or internal script bypasses this path to "peek" — including Claude/Codex-generated code. Any exception must go through a logged, reason-required admin action (rare, e.g. fraud investigation), itself an audited event.

---

## 5. Payments architecture (implements Volume 0 §12 and Volume 2 Part D flows)

| Feature | Flow | Where money "sits" |
|---|---|---|
| Community Fund donation | Donor → Processor → Category fund sub-account → Institution/supplier | Processor sub-account, momentarily |
| Direct donation to a case | Donor → Processor → Recipient's bank / institution | Never at WEI |
| Co-op Pool contribution | Member → Processor → Escrow-style sub-account (processor-held) | Processor, until paid-in threshold crossed (Vol.1 §17) |
| Co-op fulfillment | Processor sub-account → Marketplace Partner | Processor → Partner directly |
| Auction proceeds | Bidder → Processor → Ledger fund or original owner minus fee | Processor |
| Ad revenue | Advertiser → Platform, standard B2B invoice | Ordinary business banking, unrelated to user funds |

**Confirm with processor before build** (carried over from Volume 1 §18): the Co-op Pool escrow sub-account needs explicit processor sign-off as a supported "split payment"/"sub-account" primitive — this is an integration risk to de-risk early, not late.

**Idempotency & reconciliation:** every processor webhook is processed idempotently (dedup by processor transaction ref) and reconciled nightly against `Contribution`/`Payout` records; mismatches raise to the Admin dashboard, never silently resolved.

---

## 6. API & BFF layer

- **Public API** (web + mobile share this): versioned (`/v1/...`), scoped strictly by Volume 1's visibility matrix — the API cannot return a field the requester isn't entitled to, enforced by §4's row-level security, not by client-side filtering.
- **Admin API**: entirely separate auth realm and audit posture from user-facing API; every admin action is itself an event (`AdminActionTaken{reason}`).
- **BFF (Backend-for-Frontend) layer** is thin — shapes responses for web vs. mobile ergonomics, but contains **no business logic or authorization decisions** of its own; those live once, in Core API services, so web and mobile can never drift on what's visible or fundable.

---

## 7. Security & privacy

- **Encryption at rest** for all PII (legal name, BVN/NIN references, documents) — field-level, not just disk-level.
- **PII never in logs.** Structured logging strips identity fields by default; verification pipelines log decisions and reasoning, not raw documents, in the general audit trail (raw documents live in a separate, access-controlled store with its own audit).
- **No exact address, ever** (Volume 1 §13) — enforced as a schema constraint (no `exact_address` field exists at all for public-facing entities), not just a UI omission.
- **Least-privilege access** for internal roles: a support agent role cannot see legal names; only the verification pipeline and compliance role can, and every access is logged.
- **Data minimization** (Volume 0 §): collect only what a specific verification tier or feature requires — no speculative "might need it later" fields.

---

## 8. Scalability & reliability posture

Designed against Volume 0 §14's "tens of millions of users" assumption from day one, without over-building for it before it's needed:

- **Modular monolith, horizontally scaled** behind the API gateway — stateless services, session state in Postgres/Redis, not in-process.
- **Read replicas** for browse/discovery traffic (category queues, Trust Ledger, leaderboards) so heavy read paths never contend with write paths (payments, case submission).
- **Event bus decouples** notification fan-out, reputation recalculation, and Trust Ledger projection from the request path — a spike in donations never slows down case verification.
- **Backpressure over data loss:** queues, not fire-and-forget, for anything touching money or verification state.
- **Multi-region readiness deferred**, but the modular boundaries (§1) are drawn so a lane or region could be extracted later without a schema rewrite.

---

## 9. Observability

Every action must be auditable, event-driven, versioned, permission-based, observable, traceable (Volume 0 §14 verbatim). Concretely:
- Structured, correlation-ID-tagged logs across web, mobile, and backend for every request touching money, verification, or visibility.
- Dashboards on: verification SLA adherence (Vol.2 Part D), payout reconciliation mismatches, fraud report aging, `is_discoverable` transition volume (a spike here is itself a signal worth watching).
- The Trust Ledger (§2) is, deliberately, the *public* face of what internal observability tracks privately — the platform's external credibility claim and its internal ops dashboard are projections of the same event stream, so they can never quietly diverge.

---

## 10. Founder decisions (locked, v1.0)

1. **Processor choice:** Korapay, single processor at launch. The Co-op Pool escrow sub-account confirmation in §5 is scoped to Korapay's split-payment/sub-account primitives specifically — confirm with Korapay before building the Co-op Pool payment flow.
2. **Hosting/data residency:** undecided — flagged as a dedicated pre-launch research task (NDPR/data-residency review, already a Volume 7 launch gate). No default assumed; do not hard-code a region until this is resolved.
3. **Mobile-first feature gaps:** none. Web and mobile ship with identical feature parity from day one, including push-driven Case Updates (web gets an equivalent in-app/email notification, not a lesser experience).
4. **Admin access model:** single admin role at launch. §7's least-privilege design still applies to non-admin roles (support, verifier) as they're added; the founder/single admin is the only full-access role until headcount grows — revisit before Phase 2 (Volume 5 §4) if the team expands.
