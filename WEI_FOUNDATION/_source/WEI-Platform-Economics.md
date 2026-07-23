# WEI Platform Economics

*A framework for how WEI sustains itself, not a financial projection — I'm not an accountant or financial advisor, and any specific numbers below are illustrative placeholders for your own modeling, not real forecasts. What this document gives you is the structure: which categories of money exist, which ones can never be touched, and which ones can subsidize what. Fill in real figures with a real financial model once you have transaction data.*

---

## 1. Revenue Streams

Everything that generates actual platform revenue, pulled together from across the spec:

| Stream | Source | Nature |
|---|---|---|
| Advertising / Partner Campaigns (§22) | Advertisers, CSR partners | Recurring, scalable with user base |
| Co-op Pool referral commissions (§17) | Marketplace Partners, per fulfilled order | Transactional, scales with pool volume |
| Auction platform fee (§17) | Individual-donated item sales | Transactional, small volume |
| CSR Hub / Partner Page premium features (§23, §24) | Organizations wanting deeper analytics, ranking visibility | Subscription-shaped, B2B |
| Opportunity Hub partner fees (§26) | Companies/institutions running application campaigns | Per-campaign, B2B |

Notably absent, by design: **a cut of donations.** Direct and Community Fund donations pass through to their destination — this is a deliberate non-revenue category, not an oversight (see §3).

## 2. Cost Centres

The honest, unglamorous list — this is where most platforms in this category actually struggle, not on revenue:

- **Verification operations** — human reviewers confirming medical/education/business cases. This scales with headcount, not code, and is the single hardest cost to compress without compromising trust.
- **Payments processing fees** — a percentage on every transaction, paid to the processor partner (§18).
- **Fraud/Risk Engine maintenance** — ongoing tuning, false-positive review, appeal handling (§20, Governance §4).
- **Customer support / account recovery** — especially relevant given the manual-review recovery path (§19) and appeals process — this is a real, ongoing headcount cost, not a one-time build cost.
- **Content moderation** — for the Impact Media Centre and Partner Campaigns specifically, since those involve human-reviewed submissions (§22, §23).
- **Engineering & infrastructure** — standard, but worth noting this platform's scope (real-time queues, escrow sub-accounts, leaderboards, a Risk Engine) is closer to a fintech-plus-marketplace stack than a simple content app.

## 3. Which Revenues Can Never Be Touched

Directly downstream of Constitutional Article IV ("WEI never profits from idle donated money"):

- **Donated funds in transit** are never a revenue source, never earn interest for the platform, and are never delayed for platform benefit. This isn't just an ethical stance — it's the design reason the whole payments architecture (§18) avoids holding a custodial balance at all.
- **The Impact Fund** (§27) is similarly walled off — the 50% of ad revenue that flows into it is committed, not a flexible internal budget line.

## 4. Which Revenues May Subsidize What

This is the actual sustainability lever, and it's worth being explicit about the direction of the subsidy:

- **Advertising and CSR partnership revenue subsidizes the free, high-verification-cost lanes** (Medical, Education) — these are the most expensive to run (human verification at volume) and the least likely to ever be self-funding through fees, because charging fees on emergency medical requests would violate Article I outright.
- **Co-op Pool and Opportunity Hub commissions subsidize their own category** more directly, since the cost (fulfillment logistics, partner management) and the revenue (referral commissions) sit closer together.
- **Premium CSR/analytics features subsidize the Public CSR Database and Open Trust API** staying free and public — a common nonprofit-adjacent pattern: charge the organizations that benefit commercially from visibility, keep the public-good data layer free.

## 5. Long-Term Sustainability — the questions worth answering with real data, not assumptions

- What's the actual verification cost per case, by category, once volume is real? This single number probably determines whether the Medical/Education lanes are sustainable at scale more than any other variable.
- What referral commission rate do Marketplace Partners actually accept once negotiations happen, versus what's assumed on paper?
- At what user volume does CSR/advertising revenue realistically cover verification costs, and what's the runway needed to get there?

These aren't answerable from a spec document — they're the first things worth tracking once there's real transaction data, and worth revisiting this chapter once they are.
