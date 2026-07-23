# WEI Future Chapters Roadmap

*Eight ideas, each genuinely worth building, none urgent enough to belong in the core spec yet. Grouped here as a working roadmap rather than scattered feature requests — each one references where it plugs into the existing platform spec.*

---

## 1. Trust Levels

Makes the Trust Engine (spec §20) legible as tiers instead of a raw score — better for permissions logic and for users understanding their own standing, not for prestige-chasing (worth keeping "not for prestige" explicit in the UI copy, since a visible tier system easily drifts into gamified status-seeking if the framing isn't deliberate).

| Level | Name | Roughly unlocks |
|---|---|---|
| 0 | New Member | Browsing, giving |
| 1 | Community Member | Named/Public Champion visibility, basic voting weight |
| 2 | Trusted Member | Co-op Pool eligibility, Small Business Lane posting |
| 3 | Verified Contributor | Full voting weight, higher Co-op Pool tiers |
| 4 | Community Steward | Circle leadership, appeal-review eligibility as a community reviewer |
| 5 | Civic Leader | Featured recognition, Ethics Review community input channel access |

Levels are a display layer over the same underlying Trust Engine score — no new scoring logic needed, just thresholds and labels.

## 2. Ethics Review Board

Referenced throughout Governance & Stewardship as the Tier 2 decision-maker. Concretely: a standing review workflow (not necessarily a standing committee at first) that any of the following must pass through before launch — AI-driven decisions, new voting systems, new fundraising mechanisms, national campaigns. At one-person scale, this can be as simple as a checklist against the Constitution plus a logged Decision Register entry; the value is in the habit existing before it's needed at larger scale.

## 3. Open Trust API

Read-only, public, aggregate-only access to Trust Ledger-style data (spec §2) for universities, journalists, researchers, government, and NGOs — no personal data, ever. This is a natural extension of the Public CSR Database (spec §24), which already anticipated external research use. Practically: a documented, rate-limited public endpoint exposing the same aggregate counters already shown on the Trust Ledger page, plus historical time series. Worth building after the in-app Trust Ledger is stable, not before — no point versioning a public API against a UI that's still moving.

## 4. Impact Scores for Organizations

Expands the CSR Hub / National Impact Rankings (spec §24) beyond money-ranked leaderboards. Proposed factors: consistency (giving regularly vs. one large donation), geographic spread, number of beneficiaries, and impact broken out by category (education, healthcare, innovation, emergency response), plus volunteer participation. The point, stated plainly in the original idea and worth keeping as the design principle: **money shouldn't always win** — a smaller company giving consistently across three states should be able to outrank a larger one-time donor on this score, even if it can't out-rank them on raw naira given.

## 5. Internal Rule Engine

Converts hardcoded thresholds scattered across this spec — minimum contribution age, voting weight formulas, Co-op Pool queue cooldowns, Opportunity Hub eligibility rules, emergency-case thresholds — into admin-configurable policy rather than code. This is an engineering-priority item more than a product-design one: worth flagging to whoever builds this that every "magic number" introduced anywhere in the spec (contribution thresholds, cycle lengths, paid-in percentages) should be built as a configurable rule from day one rather than retrofitted later, since retrofitting configurability into hardcoded logic is far more expensive than building it in from the start.

## 6. Geographic Impact Maps

A Nigeria map, state by state, showing schools funded, businesses started, medical cases resolved, innovation grants given, CSR projects run, and active partners per state. This is a visualization layer over data that's already being tracked (Trust Ledger §2, CSR Hub §24) — no new data model needed, just a geographic aggregation and a map UI. Strong candidate for the Impact Media Centre (spec §23) or its own Trust Ledger sub-page.

## 7. Impact Seasons

A quarterly editorial rhythm — Q1 Education, Q2 Healthcare, Q3 Innovation, Q4 Agriculture (categories adjustable) — where Partner Campaigns, CSR features, Opportunity Hub campaigns, and featured stories lean toward that quarter's theme without blocking support for other categories the rest of the year. This is a marketing/programming layer, not a new system — it mostly means the Campaign Builder (spec §22) and Impact Media Centre (spec §23) need a "season" tag that content can be filtered and promoted by. Low engineering cost, real potential upside for recurring engagement and press narrative.

## 8. Platform Health Metrics

Operational KPIs, distinct from the financial/impact transparency already on the Trust Ledger — these are internal-facing (or optionally published as part of the Annual Transparency Report from Governance & Stewardship §7):

- Average verification time, by category
- Average response time (to a new case, to an appeal, to a fraud report)
- Fraud detection rate and false-positive rate
- Successful appeal rate
- Cases completed vs. abandoned
- Donation completion rate (started vs. finished payment)
- Organization response rate (to Request Introduction, to campaign review)
- Volunteer/reviewer response time

This is the dashboard that tells you whether WEI is actually operationally healthy, independent of whether the numbers on the public Trust Ledger look good — worth building into the Internal Admin dashboard (spec §11) as its own panel once there's enough volume for the metrics to mean anything.
