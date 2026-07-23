# WEI — Volume 6: AI & Automation

**Recommendations · Fraud Detection · Verification Assistance · Analytics**

- **Version:** 1.0 (locked)
- **Inherits:** Volume 0 (§14 AI Engineering Constitution, §7 Earned Visibility), Volume 2 (Verification tiers, Prioritization bands, Fraud handling), Volume 3 (event-sourced data model), Volume 4 (bands over scores).

> The test for every AI/automation feature here: **does this make a human verifier's job faster and more accurate, or does it quietly become the decision-maker?** WEI's governance model (Vol.0 §10) is explicit — "the platform verifies, the community prioritizes, the system records." AI may assist all three. AI may never *be* the verifier, the prioritizer, or the record — a human or a transparent rule always is.

---

## 1. Governing constraint: AI assists, never decides alone

This is the single rule this volume exists to enforce, because it's the one most tempting to violate for efficiency:

- **No case is auto-approved or auto-rejected by a model.** AI can flag, score, rank-order a review queue, or draft a recommendation — a human verifier (Vol.2 Part A) makes the final call, every time, for every tier including T3 community verification.
- **No funding priority band (Vol.2 Part B) is set solely by a model.** Models may compute the objective inputs (verification strength, wait time) that feed the band, but the band computation itself is the transparent, published rule from Volume 2 — not a black-box prediction.
- **Every AI-assisted decision is logged as an event** (Vol.3 §3) with which model/version produced which suggestion and what the human verifier ultimately did with it — this is what lets WEI later prove, not just claim, that AI didn't quietly become the decision-maker.

---

## 2. Fraud detection

**Purpose:** surface signal for human review faster; never auto-block a user or auto-reject a case without human confirmation.

- **Document/identity anomaly detection** — flags inconsistencies in submitted verification documents (Vol.2 Part A) for the internal review queue (T2). Output is a flag + reasoning, routed to a human reviewer, never an automatic rejection.
- **Pattern detection across cases** — duplicate-beneficiary detection, coordinated sockpuppet/wash-giving detection for leaderboard integrity (Vol.0 §10, Vol.2 Part C), Circle collusion patterns. These feed the existing Fraud/Report review queue (Vol.1 §11 Admin dashboard) as prioritized entries, not silent auto-actions.
- **Conflict-of-interest detection for T3 community verifiers** (Vol.2 Part A) — flags likely relationships (same Circle, shared location cluster, prior transaction history) between verifier and requester before a verification is finalized, for human confirmation.
- **False-positive cost is asymmetric and must be designed for:** wrongly flagging a genuine medical emergency as fraudulent causes real harm to a person in crisis (violates Vol.0 §1 "People First"). Models here are tuned and reviewed for recall on true fraud *and* explicitly monitored for false-positive rate on legitimate, especially first-time, requesters — a new user with a thin history should not be structurally penalized by a model that reads "no history" as "suspicious."

---

## 3. Verification assistance (not verification replacement)

- **Document pre-checks** — automated completeness/legibility checks (is the document present, readable, the right type) before a case enters the human review queue, so verifiers spend time on judgment calls, not intake triage.
- **Institution-confirmation matching (T1)** — automated matching of a submitted case against known institutional partner records (Vol.3 `Institution` entity) to route it to the correct hospital/school contact faster. The institution's human confirmation remains the actual verification event (Vol.3 `VerificationRecord`).
- **Reviewer decision-support summaries** — for T2 internal review, a model may draft a plain-language summary of a case file to speed up reviewer reading time. The reviewer's decision and reasoning (Vol.2 Part A/D) are what's recorded as the `VerificationRecord` — the AI summary is a drafting aid, never itself logged as the reasoning.

---

## 4. Recommendations & discovery (constrained by Earned Visibility)

Recommendation systems are the feature category most likely to accidentally violate Volume 0 §7 (no global people-search, scoped visibility only) if built carelessly. Hard constraints:

- **No cross-category "people you may want to help" recommendations.** Recommendations operate *within* the same scoping rules as browsing (Vol.1 §4) — e.g., "similar Medical cases in this category" is fine; "here are people like the one you just viewed, across categories" is not, because it starts to function as the banned global search.
- **"Today's Priority Case" (Vol.1 §16)** may be model-assisted in selection (surfacing well-verified, under-funded cases) but the selection criteria are published and auditable, the same way Category Fund banding is (Vol.2 Part B) — not an opaque personalization engine optimizing for engagement.
- **No engagement-optimized feed ranking, ever.** Category browse ordering is governed by Volume 2's transparent priority-band logic, not by a model trained to maximize scroll time, click-through, or session length. This is a direct, permanent consequence of Volume 0 §14 ("never optimize engagement through addiction") and Volume 4's ban on engagement-pattern components — it applies to ranking algorithms exactly as much as it applies to UI motion.
- **Innovation Hub matching** (sector tags → investor/partner "Looking For" matching, Vol.1 §7, §9) is the one place broader matching is appropriate, because both sides (founder and organization) are already in a discoverable, opt-in state (Vol.0 §7's exception for Innovation profiles and organizations) — recommendation here speeds up a consensual `Request Introduction` flow, it doesn't create discoverability that wasn't already earned.

---

## 5. Analytics & the Trust Ledger

- All analytics — internal ops dashboards and the public Trust Ledger (Vol.3 §9) — are **projections of the event stream**, not a separately maintained model or estimate. No metric shown publicly is a model's prediction dressed as a fact; the Trust Ledger reports what happened, not a forecast.
- **Forecasting models** (e.g., predicting Co-op Pool cycle completion times, projecting category fund demand for Phase 2 planning per Vol.5 §4) are legitimate internal planning tools but are clearly labeled as projections wherever shown to founders/ops, and are never surfaced to end users as if they were Trust Ledger facts.
- **No individual-level behavioral profiling for engagement purposes.** Analytics may aggregate (e.g., "which case story structures correlate with faster funding," to improve the guided prompts in Vol.1 §6/Vol.4 §6.1) but must not build a per-user engagement/attention profile — there is no product surface (feed ranking, notification timing optimization) that would use one, per §4, so it is not collected (data minimization, Vol.3 §7).

---

## 6. Model governance

- **Versioned and logged:** every model used in fraud detection, verification assistance, or recommendations has a version ID, and every decision it influenced logs that version (§1) — necessary for the same reason code itself is versioned: if a model update changes outcomes, WEI must be able to show exactly when and why.
- **Human override is always visible and always wins.** Wherever a human verifier or admin overrides a model's flag/suggestion, that override is the recorded decision (Vol.3 `VerificationRecord`/`FraudReport`), and the override itself becomes training signal for future model evaluation — not a discarded edge case.
- **Bias and fairness review** is a recurring, scheduled process (not a one-time launch check) for any model touching fraud flags or verification assistance, given Vol.0 §5 Principle 5 ("Opportunity for Everyone") — a fraud model that systematically flags requesters from a particular region, language, or documentation style more often is itself a fairness failure requiring the same seriousness as a governance bug.
- **No model is adopted without a rollback path** — if a new fraud-detection or verification-assistance model measurably increases false positives on legitimate first-time requesters (§2), it is rolled back, not tuned live against real people in crisis.

---

## 7. Founder decisions (locked, v1.0)

1. **Build vs. buy for fraud/document verification:** build in-house. This raises Volume 3's data-residency/compliance posture as the team's direct responsibility (no vendor to inherit compliance from) — the hosting/data-residency research task (Vol.3 §10) is now more load-bearing, not less, and should factor in what in-house model training/inference infrastructure requires.
2. **T3 community verifier tooling:** manual conflict-of-interest checks first at launch (§2); automated detection is built out with the runway available before the T3/"everyday needs" lane launches in Phase 3 (Vol.5 §4).
3. **Innovation Hub matching sophistication:** simple tag-based matching at launch (sector tags ↔ "Looking For" tags, §4). Revisit model-driven matching only once there's real Innovation Hub usage data — it's a Phase 4 lane (Vol.5 §4), so there's no rush.
