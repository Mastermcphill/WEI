# WEI — Volume 2: Governance & Operations

**Verification · Funding Prioritization · Moderation · Appeals · Fraud · SLAs**

- **Version:** 1.1 (Parts A–D locked at v1.0 and unchanged; Parts E–G added — governance layers, Decision Register, moderator accountability/COI, Annual Transparency Report)
- **Inherits:** Volume 0 (Constitution — esp. the Articles in §5, §3 Reconciling Principle, §10 Governance, §12/Article IV Custody).

> This volume answers the three questions the entire trust model reduces to:
> 1. **How do we know a case is real?** (Verification)
> 2. **When money is scarce, who gets funded first — without the platform "choosing winners"?** (Prioritization)
> 3. **What happens when someone is accused of fraud?** (Moderation & Appeals)
>
> If these three are wrong, no amount of good design saves WEI. If they are right, WEI works even with a plain interface.

---

## Part A — Verification (Tiered / Hybrid)

**Design decision:** Verification is *tiered by risk*, not one-size-fits-all. The higher the money and the more irreversible the harm of fraud, the stronger (and slower) the verification. This matches the reputation system in Volume 0 §11 and keeps operational cost proportional to risk.

### The governing rule

> **Money is verified by *where it lands*, not by how sad the story is.** Wherever possible, funds are paid **directly to an institution or supplier**, never to the beneficiary as cash. Direct-to-institution payment is WEI's single strongest fraud defense — it makes most fraud pointless because the fraudster never touches money.

### The four verification tiers

| Tier | Applies to | Verifier | Payment destination | Target SLA |
|---|---|---|---|---|
| **T1 — Institution-Confirmed** | Medical, Education, some Housing | The hospital / school / licensed supplier itself confirms the need and receives payment directly | Institution's verified account | 24–72h once institution responds |
| **T2 — Internal Review** | Small Business, Agriculture, Everyday Needs, Emergency | Trained WEI verification team reviews documents + identity (BVN/NIN) against a per-lane checklist | Supplier where possible; recipient account only when unavoidable, and capped | 48–96h |
| **T3 — Community Verifier** | Low-value everyday needs below **₦25,000** (locked) | Reputation-gated community verifiers (see below), min. N independent confirmations | Supplier or recipient, capped low | 24–48h |
| **T4 — Innovation Review** | Innovation & Startups | Panel review (internal + optional partner/mentor) — assessing legitimacy & stage, *not* picking winners | Grant-style, milestone-released to founder/institution | 5–10 business days |

**Emergency Lane** rides on top of T1/T2 with an *expedited* path: provisional visibility + a hard cap of **₦50,000** (locked) on funds released before full confirmation, with clawback-to-source if confirmation fails. Speed is bought with a *lower exposure ceiling*, never by skipping verification.

### Identity vs. case verification (kept separate)
- **Identity verification** (BVN/NIN, legal name, documents) happens **once**, in the backend pipeline. It is *never* rendered on any profile (Volume 0 §3). It produces only a status: *Verified / Pending / Rejected*.
- **Case verification** happens **per request**, and produces the badge shown publicly: *Verified · Pending Review · Institution-Confirmed*.
- A verified *identity* does not make a *case* true, and vice versa. Both are required to fund.

### Community verifiers (T3) — guardrails
- Must be reputation-gated (e.g. 3+ months consistent, clean record) — never open to anyone.
- **No verifier may verify a case they could benefit from** (same Circle, same LGA cluster if flagged, prior connection). Conflict-of-interest is a hard block, logged.
- Verifier accuracy is scored; a verifier whose approved cases later prove fraudulent loses standing. Verifiers have reputation too (Volume 0 §11).

### Institutions (T1) — the partnership backbone
- T1 only works if hospitals, schools, and suppliers are onboarded as **verified institutional partners** with confirmed payout accounts *before* their lane goes live. This is why **Medical + Education launch first** — they are the lanes where institution-confirmation is cleanest.
- Institution partnership records (accounts, contacts, payout details, dispute contacts) live in the Internal/Admin dashboard (Product Spec §11) from day one.

---

## Part B — Funding Prioritization (Hybrid)

**The tension (Volume 0 §10):** Governance says *"the community prioritizes"* and *"the platform does not choose winners"* — but the Product Spec deliberately **hides raw queue position** to prevent gaming. Both must hold.

**Resolution — two independent funding paths, so we never have to centrally rank humans:**

### Path 1 — Direct giving (donor-directed) — *the default, no queue at all*
- A donor browses a category and gives to a **specific case**, or gives to the **category Fund**.
- When a donor picks a case, **the donor prioritizes** — the platform ranked nothing. This is the purest expression of "the platform does not choose winners."
- Funding is uneven by nature. That is acceptable and honest; it is not the platform's job to equalize outcomes, only to make the process fair and transparent.

### Path 2 — The Category Fund (shared pool) — *hybrid ordering*
Money given to a *category fund* rather than a named case must be allocated somehow. Here we use a **transparent, auditable, band-displayed** mechanism — never a raw exposed score (which invites gaming), never a hidden black box (which breaks trust):

1. **Eligibility gate (objective, binary):** verification tier passed, no open fraud flag, lane cooldown respected. Non-negotiable, auditable.
2. **Priority signal (composite, published as a *band*, not a number):**
   - Objective inputs: verification strength, time waiting, urgency flag (Emergency only), amount-remaining-to-complete (completion bias — nearly-funded cases clear faster, freeing the queue).
   - Community input: verified members can signal urgency (a bounded, weighted, reputation-scaled vote) — this is *where "the community prioritizes" lives*, but it can only **reorder**, never **exclude**, and never override the eligibility gate. **Locked:** the cap is absolute — community signal can never let a lower-verified/shorter-wait case outrank a higher-verified/longer-wait case; it can only move a case within its own eligibility band.
3. **Display:** the *requester* sees a band — *"High priority" / "In review" / "Standard"* — never a raw score (Product Spec dashboard rule). The **reasoning** for a band is auditable internally and summarized publicly ("prioritized for: institution-confirmed, 14 days waiting").
4. **Anti-gaming:** community urgency signals are rate-limited, reputation-weighted, conflict-checked, and logged. Gaming attempts cost reputation.

> **Why band, not number:** a raw score is a target to be gamed and a stick to beat the platform with ("why is my 62 below their 64?"). A band + published reasons gives the *transparency of the decision* (which we owe) without the *false precision* that invites manipulation (which we refuse). This is the §3 principle applied to prioritization: transparent *decision*, protected *individual*.

**The platform still never "chooses winners":** for Path 1 the donor chooses; for Path 2 an *objective gate + community signal + published reasons* choose, and every step is recorded. No human at WEI hand-picks who gets funded.

---

## Part C — Moderation, Fraud & Appeals

### Fraud handling
- Every case carries an immutable **audit trail**: verification status, funding status, transparency log, outcome. No hidden decisions (Volume 0 §10).
- **Report** action on every case (Product Spec §6). Reports enter the Fraud/Report review queue (Admin dashboard).
- Because most money is paid **direct-to-institution**, the dominant fraud vector (fabricated beneficiary pocketing cash) is structurally suppressed. Remaining vectors (colluding institution, identity theft, staged Innovation project) get dedicated checks.
- **Clawback-to-source:** any funds in-flight when fraud is confirmed route back toward the original donors via the processor, never into a platform balance (respects Volume 0 §12).

### Appeals (due process — required, not optional — Article VI)
A dignity platform that can flag people must also let them clear their name. Four steps, per the Governance & Stewardship chapter:
1. **Notification** — the person is told they've been flagged and given a **general reason category** (e.g., "verification could not be completed," "unusual account activity") — not the specific detection signals that triggered it. Detailing the exact signals teaches evasion without helping a legitimate user; this is deliberate, not a transparency shortfall (Article III still holds — the *decision* is transparent, the *detection method* isn't a trade secret so much as a thing that stops working once published).
2. **Appeal request** — a simple form: what happened, supporting context, optional documentation.
3. **Human review** — a **different reviewer than the one who decided** looks at it fresh (no self-review, no same-reviewer loops — already locked below).
4. **Outcome + log** — decision recorded; reasoning logged internally (even if not shown in full to the user) and **fed back into Risk Engine tuning** if it reveals a false-positive pattern (Volume 1 §20's Risk Engine — a recurring false-positive class surfaced through appeals is itself a signal the detection rule needs adjusting, not just that this one case needed a human).

Appeals SLA is published (Part D). Repeated confirmed fraud → escalating consequences up to permanent removal, always with the reason recorded.

### Moderator accountability
- Every moderation action is logged **per individual moderator**, not just per organization or team — mandatory, not optional (already implied by Team Accounts' per-user action logging, Volume 1 §21).
- Overturned decisions are tracked **per moderator**. A pattern of overturned calls triggers review of that moderator's judgment, not just re-litigating the individual case.
- Moderators do not review cases where they have a personal or financial connection to the person or organization involved (see Conflicts of Interest, below).

### Conflicts of interest
- No moderator, verifier, or Ethics Review Board member may review or approve a case, campaign, or organization they, their family, or an organization they hold a financial stake in are connected to. This generalizes the T3 community-verifier conflict-of-interest hard block (Part A above) to every reviewing role in the platform, not just T3.
- Declared conflicts are **logged**, not just self-managed quietly — a simple disclosure record (discloser, subject, relationship type, timestamp) is enough at small scale, but it must exist from day one rather than being retrofitted after a real conflict causes a problem.

### Leaderboard & reputation integrity
- Leaderboard integrity monitoring (Product Spec §11) watches for wash-giving, sockpuppets, and Circle collusion — see also the Risk Engine (Volume 1 §20), which is the platform-wide generalization of this same multi-account/collusion detection.
- Reputation changes are event-sourced and reversible if a decision is later overturned on appeal.

---

## Part D — SLAs (published, because a promise you hide isn't a promise)

| Process | Target | Escalation |
|---|---|---|
| Identity verification | 48h | Auto-flag to lead after 72h |
| Case verification (T1/T3) | 24–72h | Priority queue after SLA breach |
| Case verification (T2) | 48–96h | " |
| Innovation review (T4) | 5–10 business days | Panel scheduling |
| Emergency expedited | Provisional in hours, capped release | Hard exposure ceiling until full confirm |
| Fraud report triage | 24h to first review | Freeze payouts on credible flag |
| Appeal decision | **7 days** (locked) | Different reviewer mandatory |

*All SLAs are targets to be measured and reported, not guarantees. Measured SLA performance is itself a candidate for the public Trust Ledger over time.*

---

## Part E — Who Governs, and at What Tier

Three layers, deliberately unequal in weight (from the Governance & Stewardship chapter):

- **Founder / Leadership** — holds final authority, makes Tier 1 decisions, and is the only layer that can amend the Constitution (Volume 0 §5a).
- **Ethics Review Board** — reviews high-impact features before launch. Can be one person (the founder) in year one and still function as a real gate, as long as the review actually happens and gets logged — the workflow matters more than the headcount at first. (Standing-body version: Volume 8 §2.)
- **Community input channels** — appeals, feedback, and (once it exists) the Open Trust API's public data (Volume 8 §3) — informs decisions without holding a vote over them. WEI is not a democracy; it's a platform earning trust through consistent behavior, and that distinction stays explicit so nobody's surprised later.

### Decision tiers

| Tier | Examples | Who decides | Logged where |
|---|---|---|---|
| **Tier 1** — Founder decisions | Naming, branding, account types, feature scope | Founder/Leadership alone | Decision Register (Part F) |
| **Tier 2** — Ethics Review | New voting systems, new fundraising mechanisms, AI-driven decisions, national campaigns | Ethics Review Board | Decision Register + Ethics Review sign-off |
| **Tier 3** — Community-affecting policy | Changes to Trust Engine weighting, Co-op Pool rules, voting-weight formulas | Ethics Review Board, informed by community feedback channel | Decision Register + public change note on the Trust Ledger |

**The test for which tier a decision belongs to:** does it change how the platform decides who gets help, who gets heard, or who gets trusted? If yes, it's at least Tier 2, regardless of how small the code change looks.

### How founder decisions evolve

Nothing in the Decision Register is permanently frozen — the Constitution's Article-level rules (Volume 0 §5) are the only truly immutable layer. An ordinary Decision Register entry can be revisited when:
- Its own "Future Review Criteria" field is triggered.
- It's shown to conflict with a Constitutional Article after the fact.
- Real-world outcomes (fraud rate, appeal volume, user harm reports) suggest it isn't working.

Revisiting a decision creates a **new** Decision Register entry that references the old one — the history stays visible rather than being edited away, same discipline as Volume 0's "no retroactive reinterpretation" amendment rule.

---

## Part F — The Decision Register

The permanent schema for logging major architectural/policy decisions so future changes reference a Decision ID instead of re-litigating settled questions. Entries are **append-only** — revisiting a decision creates a new entry referencing the old one (Part E above), never an edit. (Technical implementation: a `FounderDecision` table with insert-only DB grants, same discipline as `domain_events` — see Volume 3.)

**Schema:** Decision ID · Title · Status · Tier (Part E) · Founder Decision (the actual ruling) · Background · Problem Solved · Alternatives Considered · Reason Alternatives Rejected · Affected Modules · Future Review Criteria.

### Entries carried forward from the Founder Design Addendum

**WEI-DEC-0001**
- Title: Registration credential — email vs. no-email
- Status: Approved · Tier 1
- Founder Decision: Registration uses email + password + PIN, not a username/passkey/no-email model.
- Background: A no-email, no-phone sign-up system was designed one step earlier in this process, specifically to reduce third-party reliance.
- Problem Solved: Standard, familiar registration flow; email serves as login identifier without requiring email verification.
- Alternatives Considered: Username + PIN + passkey + self-custodied recovery code.
- Reason Alternatives Rejected: The original design's goal (reduce reliance on third parties) is already achieved by excluding Google/Apple/Facebook login — dropping email *too* was unnecessary friction for the UX cost it added, particularly given the higher account-recovery support burden a passkey-only model would create (§19's own recovery-centre design already anticipates this cost category).
- Affected Modules: Volume 1 §19 (Sign-Up/Sign-In), Volume 3 (Auth).
- Future Review Criteria: Revisit if account-recovery support volume becomes a problem, or if reducing third-party auth surface becomes a priority again.

**WEI-DEC-0002**
- Title: Video hosting scope
- Status: Approved, narrow interpretation confirmed · Tier 2 (new fundraising/content mechanism at platform scale)
- Founder Decision: Impact Media Centre and Partner Pages host video content — but **narrowly scoped to verified Organization / Institution / Government / Public Figure accounts only.** Individual Need-Help and Innovation profiles stay photo-plus-external-link (Volume 1 §5/§6), unchanged.
- Background: An earlier decision was no in-app video hosting anywhere, minimal photos, external links only.
- Problem Solved: Gives verified organizations a proper home for CSR/documentary content without reopening video-hosting cost (storage, bandwidth, moderation) for the entire user base.
- Alternatives Considered: Keeping all video external (YouTube/Vimeo links from Organization/Partner profiles).
- Reason Alternatives Rejected: External-only linking under-serves the Impact Media Centre's curatorial goal — WEI wants a controlled, admin-reviewed, on-platform destination for CSR storytelling specifically because that curatorial control is the differentiator, not something an external link can guarantee.
- Affected Modules: Volume 1 §5 (Universal Profile Shell, unaffected), Volume 1 §23 (Impact Media Centre).
- Future Review Criteria: Revisit if video storage/bandwidth costs or moderation load become significant, or if there's pressure to widen the scope beyond verified organizations.

**WEI-DEC-0003**
- Title: Opportunity Hub selection methods, specifically Random Draw
- Status: Approved, with a required guardrail · Tier 2 (new fundraising mechanism)
- Founder Decision: Opportunity Hub supports four selection methods (Community Choice, Partner Choice, Hybrid, Random Draw); no entry fees; eligibility from community participation including Co-op Pool participation. **Guardrail (required, not optional): a genuine non-monetary eligibility path (verified volunteering, account tenure, referrals, completed Need-Help cases as a helper) must always be sufficient on its own for Random Draw eligibility** — Co-op Pool participation (a monetary signal) may never become the dominant or required factor for that specific selection method.
- Background: An earlier version of this mechanic (cash payout, chance-based, cooldown-based "anti-flight" rule) was assessed as resembling a lottery under Nigerian law and structurally similar to Ponzi-pattern schemes (MMM Nigeria and its copycats). The current design (no entry fee, application-based, item — not cash — as prize) is substantially safer.
- Problem Solved: Fair, transparent distribution of donated/partner-provided opportunities without payment-for-chance dynamics.
- Reason for Guardrail: If Pool participation became a dominant eligibility factor for Random Draw specifically, it would risk recreating a "pay more, better odds" dynamic in substance even without a literal entry fee — the same underlying concern Article IX exists to block. The guardrail is what makes this clear Article IX compliance rather than a judgment call made case by case.
- Affected Modules: Volume 1 §17 (Co-op Pools — Auctions subsection superseded), Volume 1 §26 (Opportunity Hub).
- Dependencies: Legal sign-off still recommended before launch, per the payments/regulatory review already planned (Volume 3 §5, Volume 1 §18).
- Future Review Criteria: Revisit if legal review requires a stricter mechanism, or if usage data shows the non-monetary path isn't genuinely accessible in practice (e.g., too few volunteering slots exist to be a real alternative).

### Entries logged this session

**WEI-DEC-0004**
- Title: Adoption of Constitutional Articles VIII and IX
- Status: Approved · Tier 1 (constitutional amendment, Volume 0 §5a)
- Founder Decision: Articles VIII ("no one is made discoverable without cause") and IX ("chance is never funded by contribution") are adopted as full constitutional Articles, not ordinary platform rules.
- Background: Both were already load-bearing, hard rules elsewhere in the build — Earned Visibility (Volume 0 §7, Volume 1 §1/§4) and the Opportunity Hub eligibility guardrail (WEI-DEC-0003) respectively — proposed for promotion to constitutional status specifically because a rule that important shouldn't be quietly redesignable by an ordinary feature spec.
- Problem Solved: Closes the gap where WEI's two most safety-critical hard rules (visibility-by-default and pay-for-chance) sat one tier below the Constitution that's supposed to protect exactly this kind of rule.
- Alternatives Considered: Keep both as ordinary Volume 1/Governance rules, amendable by a standard Decision Register entry rather than a constitutional amendment.
- Reason Alternatives Rejected: Both rules are precisely the kind of thing that erodes through a hundred small "just this once" feature decisions if it isn't structurally protected — constitutional status is the mechanism that prevents that erosion.
- Affected Modules: Volume 0 §5, §7, §12.
- Future Review Criteria: None expected — constitutional-tier by design, amendable only per §5a.

**WEI-DEC-0005**
- Title: PIN step-up authentication — build now
- Status: Approved · Tier 1
- Founder Decision: Build the PIN-gated step-up-authentication layer in `apps/api` now (this session), rather than deferring to a later pass.
- Background: WEI-DEC-0001 already establishes PIN as part of the registration/auth model; the backend auth system (session-revocation JWT) was already built in a prior session without it.
- Problem Solved: Closes the gap between the approved auth spec and the actual running code before more features are built on top of an incomplete auth layer.
- Affected Modules: Volume 3 (Technical Architecture — Auth), `apps/api/src/modules/auth`.
- Future Review Criteria: Revisit the list of PIN-gated actions as new sensitive endpoints (password change, profile edit, account deletion, recovery settings) are built — each should be evaluated against Volume 1 §19's action list when it ships.

**WEI-DEC-0006**
- Title: Brand palette, typeface, and icon system — locked from founder-provided brief
- Status: Approved · Tier 1
- Founder Decision: WEI's visual identity is the founder-provided "hands lifting Nigeria" brand brief and icon system, not the placeholder palette drafted in Volume 4 §9 v1.0. Locked values: WEI Green `#1D7A46` / Green Dark `#123D24` (primary accent), Sunrise Gold `#F0A93B` (sparing secondary — CTAs and positive Trust Ledger figures only), Cream `#FBF8F2` / Ink `#16241C` (light-theme neutrals). Typefaces: Sora (display/headings), Inter (body). Icon system: a single "two hands lifting a sun" mark, carried through the app icon and category glyphs (Medical, Education, Small Business, Housing, Co-op Pools, Innovation designed so far).
- Background: Volume 4 §9 v1.0 explicitly left the palette/typeface as a placeholder pending a real founder proposal. A concrete brand brief and a working SVG icon-system spec arrived this session, superseding that placeholder rather than requiring a separate "candidate review" pass.
- Problem Solved: Closes Volume 4's last open founder-decision gap and gives `packages/ui` (and everything downstream — apps/web, future apps/admin and apps/mobile) a real, shared source of truth instead of an admittedly-fake placeholder color.
- Alternatives Considered: Keep the placeholder deep-teal palette until a separate 2–3-candidate proposal pass; adopt the founder brief's photorealistic hero image as in-app UI rather than confining it to marketing surfaces.
- Reason Alternatives Rejected: The founder brief IS the candidate proposal — running a separate review pass on top of an already-decided brief would be process for its own sake. The photorealistic hero/ethnic-name-labeled illustration is explicitly scoped by the brief itself to marketing surfaces only (website hero, App Store graphic, press kit) — reusing it as in-app UI would violate Volume 4's "nothing viewed small or often should carry that much detail" principle, and the ethnic-name labeling specifically conflicts with Article VIII's unity-not-exclusion spirit (see Volume 4 §10 for the full reasoning).
- Affected Modules: Volume 4 §9–10, `packages/ui/src/tokens.ts`, `packages/ui/src/Logomark.tsx`, `packages/ui/src/CategoryIcon.tsx`, `apps/web` (consumes via Tailwind).
- Future Review Criteria: Revisit if a professional design pass materially changes any locked hex value, or when the remaining five category icons (Food, Agriculture, Emergency, Everyday Needs, Community) are designed.

*Numbering continues in whichever volume next needs to log a decision — this register is platform-wide, not Volume-2-scoped, even though it's defined here.*

---

## Part G — Annual Transparency Report

Published once a year, publicly, pulling together:
- Trust Ledger totals for the year (Volume 1 §2)
- Impact Fund distribution (Volume 1 §27)
- CSR Hub aggregate statistics (Volume 1 §24)
- Fraud/Risk Engine outcomes: flags raised, confirmed, overturned on appeal
- Moderation accountability summary (aggregate, not per-moderator identity)
- Any Constitutional amendments or Tier 2/3 decisions made that year, with reasoning

This is the natural once-a-year moment where the Decision Register (Part F), the Trust Ledger, and this governance chapter all come together into one public document — treated as a flagship deliverable, not an afterthought compliance exercise.

---

## Founder decisions (locked, v1.0)

1. **T3 threshold:** ₦25,000.
2. **Community urgency weighting:** capped — can never outweigh verification + wait time combined.
3. **Emergency exposure ceiling:** ₦50,000 provisional release before full confirmation.
4. **Appeal window:** 7 days.
5. **Institution onboarding:** no hospitals/schools confirmed yet — this is carried forward as an open **Volume 5 execution item** (partner-sourcing plan), not a governance-design gap. See Volume 5 §3.4 / §6.
