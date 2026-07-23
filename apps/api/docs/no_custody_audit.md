# WEI Non-Custody Audit

Structure adapted from a prior project's escrow-hardening audit (same author) — there, the audit
documented a *retrofit* (removing wallet-style custody that had crept in). Here, the same
structure is used *proactively*: verifying the schema was never given a custody column in the
first place, so this doc can be re-run on every schema change as a standing check rather than a
one-time remediation record.

## Scope
- Audit date: living document — re-check after any `prisma/schema.prisma` change that touches
  `Account`, `Contribution`, `Payout`, `ProcessorSubAccount`, or `CoopMembership`.
- Runtime surface reviewed: `apps/api/prisma/schema.prisma`, `apps/api/src/modules/funding/`,
  `apps/api/src/modules/coop-pools/`.
- Goal: verify `apps/api` never represents a WEI-held balance anywhere, per
  `WEI_FOUNDATION/Volume-0-Constitution` §12 ("the platform never custodies user funds").

## The rule this audit checks
> Every naira in motion is either mid-transit through Korapay, or already at its destination (an
> institution, a retailer, or a recipient's own bank account). No table holds a balance on WEI's
> books beyond the seconds a transaction is in flight.

## Stored-value columns: none found
Checked every model in `prisma/schema.prisma` for a mutable balance field (`balance`,
`wallet_balance`, `principal_balance`, or any column incremented by more than one write path):

- `Account` — no balance field. `isDiscoverable` is the only db-maintained computed field, and
  it's a boolean, not money.
- `Contribution` — a fact about one completed processor transaction (`processorTransactionRef`
  unique), not a running total. `Case.raisedAmount` is a derived cache incremented once per
  Contribution via `FundingService.recordContribution`, always in the same transaction as the
  Contribution insert — never independently writable.
- `ProcessorSubAccount` — holds only `processorRef` (a Korapay sub-account/split reference
  string), never an amount. WEI never queries or stores "how much is in this sub-account"; that
  number lives at Korapay, not here.
- `Payout` — a fact about one completed disbursement, immutable after creation.
- `CoopMembership.paidInAmount` / `paidInPct` — a per-member running total, but it is scoped to a
  single pool's threshold-eligibility check (Vol.1 §17), not a withdrawable balance; there is no
  endpoint anywhere that reads this field and pays it out to the *member* — money only ever moves
  member → Korapay sub-account → Marketplace Partner, never back to a member as cash.

**Determination: no stored-value model exists.** This is a by-design result of Volume 3 §2's
schema, not a retrofit — there was never a `Wallet` model to remove.

## Endpoints checked for custody-adjacent behavior
- `POST /v1/cases/:caseId/contributions/initialize` (`funding.controller.ts`) — always calls
  `KorapayProvider.initializeTransaction`; there is no code path where this endpoint credits an
  internal balance instead of returning a Korapay checkout URL.
- `POST /v1/webhooks/korapay` — only reachable action is `FundingService.recordContribution`,
  which increments `Case.raisedAmount` (a donation-progress display number, not a spendable
  balance) and inserts a `Contribution`. No admin override path exists that lets staff manually
  credit an account.
- No `/wallet`, `/balance`, `/topup`, or `/withdraw` routes exist anywhere in `apps/api/src` —
  confirmed by the absence of any controller registering those paths.

## Admin tools checked
- `apps/api/src` has no admin-facing money-adjustment endpoint yet (Volume 3 §10: single admin
  role at launch, and the admin app itself isn't scaffolded — see `apps/admin/README.md`). This
  audit item is trivially satisfied today only because the surface doesn't exist; **re-run this
  check the moment an admin payout/adjustment endpoint is added**, and require every such
  endpoint to write a `Payout` row (processor-mediated) rather than mutate any account-scoped
  number directly.

## What would fail this audit (a checklist for future PRs)
- [ ] Any new Prisma field that WEI's own code increments/decrements based on user action, where
      that number represents "money available to the account," not "money already sent by/to a
      processor for one specific transaction."
- [ ] Any endpoint that pays a member/donor "back" from a Co-op Pool balance without going through
      Korapay's refund API.
- [ ] Any admin endpoint that adjusts a balance-like field without producing a `Payout` (or
      equivalent processor-mediated) record.

## Remaining note
The Co-op Pool escrow sub-account flow (`CoopPoolsService`, Volume 3 §10) still needs explicit
Korapay sign-off that its split-payment/sub-account primitive behaves as documented here before
that lane goes live — this audit describes the *intended* money flow, not yet a verified one.
