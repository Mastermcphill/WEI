# WEI

Monorepo for WEI — see `WEI_FOUNDATION/` for the full spec (constitution, product, governance,
technical architecture, design, business, AI, and production-readiness volumes).

```
apps/
  api/      NestJS modular monolith — the only backend, shared by web/mobile/admin (Vol.3 §1)
  web/      not yet scaffolded (Next.js planned)
  mobile/   not yet scaffolded (React Native/Expo planned)
  admin/    not yet scaffolded (Next.js planned — internal verification/fraud/ops dashboard)
packages/
  contracts/  shared TS types (account/case/lane/priority-band enums, roles) — single source of
              truth for every client that isn't apps/api itself; mirrors prisma/schema.prisma by hand
  ui/         design tokens (Volume 4) + primitives with WEI's design rules enforced structurally
              (e.g. PriorityBandChip has no numeric-score prop — see packages/ui/src)
```

Tooling: npm workspaces + Turborepo. `npm run build|dev|lint|typecheck|test` at the root fans out
to every workspace via `turbo.json`.

## Provenance note

Several pieces here were adapted from prior projects by the same author, after a deliberate
reuse survey across ~10 other codebases on this machine. Where that happened, the file's header
comment says so explicitly and names what was adapted vs. what's WEI-original:

- `apps/api/src/modules/funding/providers/korapay.provider.ts` — adapted from a LifeNest project's
  Korapay client (charge/verify/refund/disburse + HMAC webhook verification).
- `apps/api/src/modules/coop-pools/coop-pools.service.ts` (transition guard) — adapted from
  FlipTrybe's `order_state_escrow.py` state-machine pattern (Python → TypeScript, order-hold
  concept → Co-op Pool membership).
- `apps/api/src/modules/auth/session-revocation.ts` + the `RefreshSession` model — adapted from a
  LifeNest project's session-revocation design (DB-backed, real-time-revocable JWT sessions).
- `apps/api/src/common/idempotency.service.ts` — pattern adapted from a VIDZI project's Redis
  idempotency guard (Python → TypeScript).
- `apps/api/src/common/events/event-bus.service.ts` (Redis Streams publish) — pattern adapted
  from STARRIA's `DomainEvent`/Redis Streams event-bus shape.
- `apps/api/docs/no_custody_audit.md` — structure adapted from FlipTrybe's `escrow_audit.md`,
  applied to WEI's own schema.
- Root `package.json`/`turbo.json`/`tsconfig.base.json` and the `packages/contracts`+`packages/ui`
  split — structure copied from `D:\LIFENEST UK`'s monorepo layout.
- `packages/ui/src/tokens.ts` — structure (theme + semantic + motion-duration tokens) referenced
  from RUNNR's `design-tokens.json` and HAILO_CORE's token-class pattern; the actual palette is
  fresh for WEI (Volume 4 §9 founder decision), not copied.

Nothing here was copied wholesale without adaptation to WEI's own schema, event model, and
WEI_FOUNDATION rules — each file's header explains what changed and why.
