# WEI — Volume 7: Testing & Production Readiness

**Quality Gates · Audits · Resilience · Disaster Recovery**

- **Version:** 1.0 (locked)
- **Inherits:** all prior volumes — this volume's job is to prove, before launch and continuously after, that the promises made in Volumes 0–6 actually hold under real conditions.

> A promise that hasn't been tested under failure is not a promise, it's a hope. This volume exists so that "the platform never custodies funds," "no hidden decisions," and "nothing manual, nothing forgettable" are *verified facts about the running system*, not just claims in a design document.

---

## 1. Quality gates (nothing ships without these)

Each gate maps to a specific prior-volume promise it exists to protect — a gate isn't generic "good practice," it's evidence for a named claim.

| Gate | Protects | Failure = blocked release |
|---|---|---|
| **Visibility/RLS test suite** | Vol.0 §7, Vol.3 §4 — `is_discoverable` enforcement | Any query that can return a non-discoverable individual's row to a non-owner, from any role, blocks release |
| **Money-never-at-rest audit** | Vol.0 §12 | Any code path that writes a WEI-held balance (rather than a processor sub-account reference) blocks release |
| **Priority band leak test** | Vol.2 Part B, Vol.4 §3 | Any API response or UI surface exposing a raw numeric score instead of a band blocks release |
| **Audit trail completeness** | Vol.0 §10 "no hidden decisions" | Any state-changing action (verification, payout, appeal, reputation change) that doesn't emit a corresponding event blocks release |
| **AI-decision-boundary test** | Vol.6 §1 | Any code path where a model output triggers a case approval/rejection or payout without a logged human decision blocks release |
| **Accessibility gate** | Vol.4 §5 | WCAG 2.1 AA automated + manual spot-check failures block release for the affected screen |
| **PII exposure scan** | Vol.3 §7 | Legal name, BVN/NIN, or exact address found in logs, error messages, or a non-authorized API response blocks release |

These gates run in CI on every change, not just before major releases — because Volume 3's modular monolith and event-driven design mean regressions here are subtle (a new module can reintroduce a visibility leak without touching the original `is_discoverable` code at all).

---

## 2. Testing strategy by layer

- **Unit/contract tests** on every Core API service boundary (Vol.3 §1 module list: Identity, Cases, Funding, Verification, Reputation, Payments, Notifications) — each module's contract with the BFF layer is tested independently, since Volume 3 explicitly requires business logic to live once, in Core services.
- **Event-sourcing replay tests** — given a recorded event stream, projections (`TrustLedgerSnapshot`, reputation scores, priority bands) must be deterministically reproducible. This is the mechanical proof behind Volume 3 §3's claim that the public ledger and internal ops views can never quietly diverge — if a replay produces different numbers than what was actually shown, that's a release-blocking bug, not a rounding footnote.
- **Payments integration tests against processor sandbox** — every flow in Volume 3 §5's table (community fund, direct donation, Co-op Pool escrow, fulfillment, auction proceeds, ad revenue) has an end-to-end sandbox test, including webhook idempotency and reconciliation-mismatch handling (Vol.3 §5).
- **Verification workflow tests per tier** (Vol.2 Part A) — simulate T1 institution confirmation, T2 internal review, T3 community verification (including conflict-of-interest rejection), T4 innovation panel, confirming each produces the correct `VerificationRecord` and case status transition.
- **Appeals due-process tests** (Vol.2 Part C) — confirm structurally that an appeal is never routed to the same reviewer who made the original decision; this is tested as an invariant, not spot-checked manually.
- **Load testing against Volume 0 §14's stated scale assumption** ("tens of millions of users") — not because launch traffic will be that high, but because the modular monolith's horizontal-scaling design (Vol.3 §8) needs to be proven under synthetic load before it's needed for real, not discovered as a limit during a real funding surge (e.g., a viral Emergency case).

---

## 3. Security & privacy audits

- **Independent penetration test** before public launch, repeated on a recurring cadence (e.g., annually or after major architecture changes) — covering the API, admin realm, and the RLS-based visibility enforcement in particular, since that's the single most safety-critical mechanism in the system (Vol.3 §4).
- **Data residency/compliance review** (ties to Vol.3 §10 open question on hosting) — confirms BVN/NIN handling meets Nigerian data protection requirements (NDPR) before any real identity documents are processed, not after.
- **Least-privilege access audit** (Vol.3 §7) — a scheduled review confirming internal roles (support, verification reviewer, fraud reviewer, admin) still match their intended access boundaries as the team grows; role creep is a realistic failure mode as headcount increases.
- **Third-party/vendor review** — payment processor, any KYC/fraud vendor (Vol.6 §7 open question), and hosting provider are reviewed for their own security posture and data-handling terms before integration, since a vendor breach touching BVN/NIN data would be a WEI trust failure regardless of fault.

---

## 4. Resilience & disaster recovery

- **Backup and restore drills, actually performed, not just configured** — Postgres primary + event store backups are restored to a clean environment on a schedule (e.g., quarterly) to confirm the backup is real and the restore procedure works, not merely assumed to work because backups are "enabled."
- **Processor outage runbook** — since money movement depends entirely on the payment processor (Vol.0 §12), there must be a defined, tested behavior for processor downtime: cases and pools show an honest "payments temporarily unavailable" state (consistent with Vol.4's empty-state philosophy — factual, not alarming) rather than silently failing or, worse, falling back to any mechanism that would have WEI hold funds.
- **Event bus backpressure drill** — confirm that a burst in Contribution events (viral case) queues and processes correctly under Volume 3 §8's backpressure-over-data-loss design, rather than dropping events or corrupting the audit trail under load.
- **Institution/verifier unavailability plan** — what happens to a T1 case if the confirming hospital is slow or unresponsive past SLA (Vol.2 Part D)? A tested escalation path (auto-flag to a human ops lead, transparent status shown to the requester) prevents a case from silently stalling — this is a dignity issue (Vol.0 §6) as much as an ops one, since the requester is a real person waiting.
- **Incident communication plan** — when something does go wrong (a breach, an outage, a reconciliation mismatch), the response itself must honor Volume 0 §10 ("no hidden decisions"): a plain-language, timely public disclosure standard, decided in advance rather than improvised under pressure.

---

## 5. Production readiness checklist (launch gate for Phase 1, per Volume 5 §4)

Before Phase 1 (Medical + Education) goes live publicly:

- [ ] All Section 1 quality gates passing and enforced in CI
- [ ] Penetration test complete, findings remediated
- [ ] NDPR/data-residency review complete
- [ ] Backup/restore drill performed successfully at least once
- [ ] Processor sandbox → production cutover tested, including webhook handling
- [ ] T1 institutional partners for Phase 1 categories confirmed and onboarded (Vol.5 §3.4 — this is a business gate as much as a technical one, and blocks launch equally)
- [ ] Trust Ledger live and populated from real (even if small-volume) data before public launch — it should never launch empty or with placeholder numbers, which would itself violate Volume 0 §10
- [ ] Appeals process tested end-to-end with a real (internal, simulated) case
- [ ] Accessibility audit passed for all Phase 1 flows (Vol.4 §5)
- [ ] Incident communication plan documented and internally rehearsed

---

## 6. Ongoing operational cadence (post-launch, not one-time)

- **SLA adherence review** (Vol.2 Part D) — monthly, published internally, feeding into Trust Ledger transparency over time (Vol.3 §9's note that measured SLA performance is itself a Trust Ledger candidate).
- **Fairness/bias review** (Vol.6 §6) — recurring, not one-time, for any model touching fraud or verification.
- **Reconciliation mismatch review** (Vol.3 §5) — any recurring pattern of mismatches is treated as a systemic signal requiring root-cause investigation, not repeated manual correction.
- **Phase-gate reviews** — before advancing from Phase 1 to Phase 2 (and each subsequent phase, Vol.5 §4), a formal review confirms the *previous* phase's trust and operational metrics (SLA adherence, fraud rate, appeal outcomes) support taking on the next phase's complexity — phases advance on evidence, not on a calendar.

---

## 7. Founder decisions (locked, v1.0)

1. **Penetration test vendor/cadence:** in-house security review to start for Phase 1 launch; revisit engaging an external firm once the team and budget grow (this is a lighter bar than the "external firm before launch" default proposed earlier — track it as a risk accepted deliberately, not overlooked).
2. **Backup/restore drill ownership:** no named owner yet since there's no ops team — this must be assigned explicitly to a specific role at the first relevant infra/ops hire, not left as tribal knowledge. Add to the Phase 1→Phase 2 hiring checklist.
3. **Incident disclosure threshold:** any incident touching user data (BVN/NIN, PII) or fund movement triggers public disclosure, per Volume 0's "no hidden decisions" principle. Purely internal/operational incidents with no user impact are handled internally. This is a lower, more disclosure-favoring bar than a materiality threshold — consistent with WEI's transparency commitments elsewhere.
3. **Incident disclosure threshold:** what severity of incident triggers public disclosure vs. internal-only handling — worth deciding in advance per §4's "decided in advance, not improvised" principle, likely alongside legal counsel given NDPR implications.
