# WEI — Volume 5: Business & Growth

**Monetization · CSR & Partnerships · Launch Strategy · Growth Philosophy**

- **Version:** 1.1 (§1–6 locked at v1.0 and unchanged; §7–9 added — Cost Centres, Protected Revenues, Subsidy Model, from Platform Economics)
- **Inherits:** Volume 0 (Constitution, Article IV Custody, §15 "Trust Before Growth"), Volume 1 (Trust Ledger §2, Advertising System §15, Opportunity Hub §8 [Vol.1.2] — supersedes the Auction-fee line below), Volume 2 (Institution onboarding gates lane launch, Decision Register), Volume 3 (payment flows, sub-accounts).

> The test for every revenue idea in this volume: **does this money-making mechanism increase or decrease trust when a user learns exactly how it works?** If explaining it plainly would make someone trust WEI *less*, it doesn't ship — regardless of margin.

---

## 1. Revenue philosophy

WEI is not free to run, and pretending otherwise would itself be a transparency failure. But **every revenue stream must be one a user could have explained to them and come away trusting the platform more, not less.** This is the commercial expression of Volume 0 §15 ("Trust Before Growth").

The test in practice: revenue is legitimate here if it comes from **value genuinely created** (a discount negotiated, a partnership that funds more cases, an ad slot that doesn't touch a vulnerable moment) — not from **friction, opacity, or exploiting urgency** (no "processing fee" sprung at checkout, no pay-to-be-seen for help-seekers, no interest charged on Co-op Pool installments beyond simple cost recovery).

### Revenue streams (all already implied by Volumes 1–3; this volume makes them a coherent business model)

| Stream | Mechanism | Trust posture |
|---|---|---|
| **Referral/affiliate commission** (Co-op Pools) | Small % from Marketplace Partner on fulfilled bulk orders (Vol.1 §17) | Transparent — disclosed as "platform commission" in the Trust Ledger, paid by the partner, never added as a hidden markup to the member's price |
| **Ad revenue** (Tier 1 sponsor + Tier 2 standard units) | Vol.1 §15 — sponsor placements + clearly labeled clickable units, never on help-seeking screens | Every naira auditable back into the Trust Ledger allocation report |
| **Opportunity Hub / Auction platform fee** *(superseded — see note)* | Small % on individual-donor item proceeds (Vol.1.1 §17 Auctions) | Disclosed at listing time; donor chooses fee-split vs. full-to-community-fund |
| **CSR partnership fees** | Companies pay for structured CSR campaign tooling, reporting, and "In Partnership With" badge placement (not for outcomes or beneficiary access) | Money buys *visibility and tooling*, never influence over who gets funded or verified — this boundary is absolute (see §3) |
| **Institutional partnership (future, optional)** | Premium tooling for large NGOs/hospitals managing many cases (reporting, bulk verification workflows) | A SaaS-style fee for *operational tooling*, not for preferential treatment |

*Note (Decision Register WEI-DEC-0003): the Auctions mechanic above is superseded by the Opportunity Hub (Vol.1.2 §8) — bidding is removed entirely ("Applications. Never bidding."), replaced by Community Choice / Partner Choice / Hybrid / Random Draw selection, no entry fees. Opportunity Hub is not itself a revenue stream (no entry fee to monetize) — any future platform fee on fulfillment logistics would need its own Decision Register entry, not an assumed continuation of the old auction-fee line.*

### What WEI will never monetize
- **Never** pay-to-be-seen for individual help-seekers or Innovation founders (would invert the entire visibility model in Vol.0 §7, Article VIII).
- **Never** sell or license user data — no data broker relationships, no "anonymized insights" sold to third parties. Data minimization (Vol.3 §7) exists precisely so there's nothing to sell.
- **Never** interest or profit margin baked into Co-op Pool installment plans beyond simple, disclosed cost recovery (Vol.1 §17's "normal hire-purchase," not a lending product).
- **Never** a "boost my case" paid feature — this would directly contradict Volume 2's entire prioritization design (bands + reasons, never money-buys-rank).
- **Never a cut of donations.** Direct and Community Fund donations pass through to their destination in full — a deliberate non-revenue category, not an oversight (§7 below). This is the single most-checked claim a skeptical user will test, so it stays absolute.
- **Never** interest, delay, or advantage from donated money sitting in transit (Article IV) — this is why the WEI Impact Fund (Vol.1.2 §9) is funded from ad revenue, never from donation float.

---

## 2. The Trust Ledger as the business model's spine

Every revenue stream above already has a line in the Trust Ledger (Vol.1 §2, Vol.3 §2 `TrustLedgerSnapshot`). This is deliberate: **WEI's monetization strategy and its transparency mechanism are the same artifact.** A user who wants to know "how does WEI make money" gets the same public page as a user who wants to know "how much has WEI raised this month." There is no separate, less-scrutinized revenue story — this is itself the credibility differentiator named back in Volume 0's origin conversation ("a platform that can show, transaction by transaction, that it never touched anyone's money as cash").

---

## 3. CSR & Partnership model

### The hard boundary
> **Money can buy visibility and tooling. It can never buy verification outcomes, funding priority, or beneficiary access.**

This must be explicit in every partner contract, not just implied. A corporate sponsor of the Education category fund gets: a badge, a line in the Trust Ledger, aggregate impact reporting, a CSR export. They do **not** get: influence over which student's case is verified faster, a say in the priority band algorithm (Vol.2 Part B), or any beneficiary contact information (which doesn't exist to sell in the first place — Vol.1 §13).

### Partnership tiers (mapped to existing account types, Vol.1 §9)
1. **Sponsor/Partner placements** (Vol.1 §15 Tier 1) — category sponsorship, "In Partnership With" badges. Entry-level CSR engagement, low integration lift.
2. **CSR Campaign Partner** — structured giving campaigns, employee volunteering integration (Vol.0 §6 "CSR Network"), impact reporting/exports. Mid-tier, requires the Organization Dashboard tooling (Vol.1 §11).
3. **Marketplace Partner** — retailers fulfilling Co-op Pools and Auctions (Vol.1 §17). Revenue-sharing relationship, not a sponsorship one — onboarded with negotiated bulk-discount agreements before their category tier goes live.
4. **Institutional Partner** — hospitals, schools, government agencies whose participation *is* the verification backbone (Vol.2 Part A, T1). These are onboarded first, before their lane launches, and the relationship is operational, not primarily commercial — though premium tooling (item 5 in §1's table) may monetize this relationship later without compromising it.

### Onboarding sequencing (ties directly to launch strategy, §4)
Because Medical and Education launch first (Vol.0 README, Vol.2 Part A), **institutional partnerships in those two categories must be secured before the platform's public launch date**, not after. **Founder decision (locked, v1.0):** the launch date is a fixed calendar date, not partner-relative — institutional partner-sourcing (§6) is therefore on the critical path to that date and must be tracked as a hard deadline risk, not a soft dependency. As of this version, **no hospitals or schools are confirmed as partners** — a partner-sourcing plan (target list, outreach owner, sign-by date working backward from the launch date) is the immediate next action item, not a design gap.

---

## 4. Launch strategy

### Principle: design whole, release lanes progressively (Vol.0 README, Vol.1 §14)
The full schema and feature set are built. What launches publicly is sequenced:

**Phase 1 — Foundation lanes (Medical + Education)**
- Requires: T1 institutional partners onboarded (§3.4), verification pipeline live (Vol.2 Part A), Trust Ledger live from day one (transparency has to be visible before scale, not retrofitted).
- Direct-giving path (Vol.2 Path 1) is the primary funding mechanism at this stage — simpler to reason about publicly, no Category Fund band-allocation complexity needed yet at low volume.
- Organization profiles (NGO/Institution) live from day one — they're needed to make Phase 1 credible.

**Phase 2 — Category Fund + community prioritization**
- Only introduced once there's enough case volume in Phase 1 categories that donor-directed giving alone leaves cases unfunded unevenly enough to need it. Introducing Vol.2's band-based allocation before there's real volume would mean shipping complexity with nothing to prove it works.
- Reputation system (Vol.0 §11) needs a real usage history to be meaningful — this is also the natural point to activate it.

**Phase 3 — Everyday Needs, Housing, Food, Emergency**
- Broader lanes, T2/T3 verification tiers exercised at higher volume once T1 has proven the model.
- Leaderboards, Circles, and CSR Campaign Partner tooling activate here — retention mechanics (Vol.1 §16) matter more once there's a returning user base worth retaining.

**Phase 4 — Innovation Hub, Community Commerce (Co-op Pools, Marketplace, Auctions)**
- The most operationally complex lanes (T4 panel verification, Marketplace Partner bulk agreements, escrow sub-account mechanics per Vol.3 §5) launch last, once the platform has operational muscle and processor relationships proven at smaller scale.
- This is also the sequencing that lets the Co-op Pool escrow question (Vol.1 §18, Vol.3 §5 open item) get resolved with a live processor relationship already in place, rather than as a launch blocker.

### Why this order, explicitly
Each phase only depends on trust and infrastructure proven in the phase before it. Nothing is skipped from the schema (Volume 3 is built in full); what's sequenced is *which promises WEI is making publicly at any given moment* — and a broken promise made early (e.g., a Co-op Pool member whose turn never comes because the operational muscle wasn't there yet) costs far more trust than a feature that simply isn't live yet.

---

## 5. Growth philosophy (distinguishing growth from trust, per Vol.0 §15)

- **No growth-hacking mechanics:** no referral-for-cash schemes, no "invite 3 friends to unlock," no artificial scarcity in feature access. Every retention mechanic used is drawn strictly from Vol.1 §16's approved, non-monetary list (progress, updates, streaks, recognition) — nothing new is added to grow faster without passing the same seven-filter test as Volume 4's design decisions.
- **Growth follows credible cases, not marketing spend.** The primary growth engine is: a real, verified, well-told case (Vol.1 §6's structured "After" story) funds successfully and visibly, and that visible success is what recruits the next donor and the next help-seeker. Paid acquisition, if used at all, amplifies real stories — it never substitutes for having them.
- **CSR partners are a growth channel, not just a revenue one** — a company's employees onboarding via a CSR campaign (Vol.0 §6) bring trust-by-association that paid ads cannot buy.
- **The Trust Ledger itself is a growth asset** — a live, honest, growing public number ("₦48.2m funded this month") is the single most persuasive piece of marketing collateral WEI has, and it costs nothing extra to produce since it's already required for transparency (§2).

---

## 7. Cost Centres

The honest, unglamorous list — this is where most platforms in this category actually struggle, not on revenue:

- **Verification operations** — human reviewers confirming medical/education/business cases (Volume 2 Part A). Scales with headcount, not code — the single hardest cost to compress without compromising trust.
- **Payments processing fees** — a percentage on every transaction, paid to Korapay (Volume 3 §5, §10).
- **Fraud/Risk Engine maintenance** — ongoing tuning, false-positive review, appeal handling (Volume 1.2 §2, Volume 2 Part C/F's appeal feedback loop).
- **Customer support / account recovery** — especially given the manual-review recovery path (Volume 1.2 §1) and the appeals process — real, ongoing headcount cost, not a one-time build cost.
- **Content moderation** — for the Impact Media Centre and Partner Campaigns specifically, since both involve human-reviewed submissions (Volume 1.2 §4, §5).
- **Engineering & infrastructure** — this platform's scope (real-time queues, escrow sub-accounts, leaderboards, a Risk Engine) is closer to a fintech-plus-marketplace stack than a simple content app.

## 8. Which Revenues Can Never Be Touched

Directly downstream of Article IV ("WEI never profits from idle donated money"):

- **Donated funds in transit** are never a revenue source, never earn interest for the platform, and are never delayed for platform benefit. This isn't just an ethical stance — it's the design reason the whole payments architecture (Volume 3 §5) avoids holding a custodial balance at all.
- **The WEI Impact Fund** (Volume 1.2 §9) is similarly walled off — the 50% of ad revenue that flows into it is committed the moment ad revenue is recorded, not a flexible internal budget line.

## 9. Which Revenues May Subsidize What

The actual sustainability lever, worth being explicit about the direction of the subsidy:

- **Advertising and CSR partnership revenue subsidizes the free, high-verification-cost lanes** (Medical, Education) — the most expensive to run (human verification at volume) and the least likely to ever be self-funding through fees, since charging fees on emergency medical requests would violate Article I outright.
- **Co-op Pool commissions subsidize their own category** more directly, since the cost (fulfillment logistics, partner management) and the revenue (referral commissions) sit closer together.
- **Premium CSR/analytics features subsidize the Public CSR Database and Open Trust API (Volume 8 §3) staying free and public** — a common nonprofit-adjacent pattern: charge the organizations that benefit commercially from visibility, keep the public-good data layer free.

### The questions worth answering with real data, not assumptions
- What's the actual verification cost per case, by category, once volume is real? This single number probably determines whether the Medical/Education lanes are sustainable at scale more than any other variable.
- What referral commission rate do Marketplace Partners actually accept once negotiations happen, versus what's assumed on paper?
- At what user volume does CSR/advertising revenue realistically cover verification costs, and what's the runway needed to get there?

These aren't answerable from a spec document — they're the first things worth tracking once there's real transaction data, and worth revisiting this volume once they are.

---

## 10. Founder decisions (locked, v1.0 §1–6; v1.1 adds §7–9 as documentation, no new founder decisions required)

1. **Launch date framing:** fixed calendar date. Institutional partner-sourcing (§3.4) is therefore a hard-deadline execution risk to manage against that date, not a self-pacing dependency. **Action item:** set the calendar date, then work backward to a partner sign-by date.
2. **CSR partner commercial terms:** free at launch, premium tooling introduced later (item 5 in §1's table) once the CSR Campaign Partner relationship and product are proven.
3. **Marketplace Partner negotiation:** no candidate retailers confirmed yet. **Action item:** draft a partner-sourcing plan for Co-op Pool categories (Vol.1 §17), same execution track as institutional partner-sourcing above — both are pre-launch business development work, not open design questions.
4. **Paid acquisition appetite:** zero paid marketing at launch — pure organic + CSR-channel growth (§5), consistent with "growth follows credible cases, not marketing spend."
