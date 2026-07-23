# WEI — Volume 0: Founder Constitution

**Founder Constitution, Product Philosophy & AI Engineering Blueprint**

- **Project:** WEI
- **Identity:** WE + I = Together, We Change Lives.
- **Version:** 2.0 (Articles adopted — supersedes the v1.0 "Seven Constitutional Principles" framing)
- **Status:** Foundational Constitution — immutable in principle. Amendable only per §5a.

*This document consolidates the founder documents into a single, non-contradictory charter. Where sources disagreed, the reconciliation is stated explicitly and marked ⚖️. §5 was rewritten in v2.0 to adopt `WEI-Constitution.md`'s nine Articles as the platform's supreme, enforceable rule set — formalizing (not replacing the substance of) the original seven principles. See Decision Register (Volume 2 §E) entry WEI-DEC-0004 for the adoption record.*

---

## 1. What WEI is

WEI is **not** a donation app, **not** crowdfunding, **not** a social network, **not** a charity.

WEI is a **Trust Infrastructure Platform** — a place where communities, organizations, institutions, governments, philanthropists, innovators, and individuals collaborate transparently to solve real problems through collective action.

WEI exists because **no single person changes a nation alone.**

- **WE** represents all of us.
- **I** represents each of us.
- Together, **WE + I = WEI.**

WEI transforms individual acts of generosity into collective impact — making helping others simple, transparent, and accessible to everyone.

**WEI is a social institution enabled by technology, not a technology product that happens to help people.** Institutions are built around values first and software second. This ordering is deliberate and permanent.

---

## 2. Mission, Vision, Core Promise

**Mission** — To build the world's most trusted platform where communities, organizations, institutions, and individuals come together to solve real problems through transparent action.

**Vision** — A future where no good idea, urgent need, or life-changing opportunity is limited by a lack of community support.

**Core Promise**
- Every contribution matters.
- Every decision is transparent.
- Every life counts.

---

## 3. The Reconciling Principle ⚖️

The founder documents assert both *"Transparency by Default"* and *"Nobody is discoverable by default."* These are reconciled — permanently — by:

> **WEI is radically transparent about money, decisions, and outcomes — and radically protective of individuals. The system is public; the person is private.**

Practical consequences:
- **Public, always:** aggregate counters, money flows, allocation reports, decision reasoning, organization profiles, verification *status* (not verification *data*).
- **Private by default:** individual identity, contact details, contribution amounts, legal name, verification documents (BVN/NIN), and *discoverability itself*.
- A person becomes findable only while in a specific state that requires it (see §7).

---

## 4. Product Philosophy

Money is **not** the product. **Trust is the product.**

- Technology enables trust.
- Transparency sustains trust.
- Community multiplies trust.

WEI moves more than money — it moves **trust, opportunity, generosity, partnerships, knowledge, and community action.** Money is only one form of contribution, alongside volunteer time, mentorship, equipment, expertise, corporate sponsorship, institutional partnership, technology, and skills.

Every feature must strengthen trust. **If a feature increases engagement but weakens trust, it is not built.**

---

## 5. The WEI Articles (supreme, enforceable — supersedes the original "Seven Principles" framing)

*Where any feature, decision, or future addendum conflicts with an Article below, the Article wins — the feature gets redesigned, not the Constitution. Every new feature is checked against these before it enters the Decision Register, not after. Articles I–VII formalize the original seven principles (People First, Trust Above All, Transparency by Default, Community Before Individual Gain, Opportunity for Everyone, Recognition with Integrity, Impact That Lasts) into enforceable rules; Articles VIII and IX were adopted as constitutional in Decision Register entry WEI-DEC-0004 — not new ideas, but existing hard rules (Earned Visibility, the Opportunity Hub eligibility guardrail) promoted to this tier because they're exactly what a constitution exists to protect.*

**Article I — People before profit.** No feature is approved because it is profitable if it is not first good for the people it touches.

**Article II — Trust before growth.** User acquisition never justifies a shortcut on verification, transparency, or safety. (§15 below.)

**Article III — Transparency before convenience.** If a feature is easier to build by hiding how money or decisions move, it gets rebuilt, not shipped.

**Article IV — WEI never profits from idle donated money.** No feature may earn WEI money, interest, or advantage from funds sitting in transit, held, or delayed. This is already load-bearing in §12's payment architecture — the no-custodial-wallet rule exists *because* of this Article, not the other way around.

**Article V — Every public metric must be independently auditable.** A number on the Trust Ledger that cannot be traced to a real transaction does not get published, no matter how good it looks.

**Article VI — Every moderation decision must be reviewable.** No flag, ban, limitation, or fund freeze is final without a path for the affected person to be heard by a human. (Appeals process: Volume 2 §C.)

**Article VII — Dignity outranks engagement.** A feature that increases time-in-app, clicks, or retention at the cost of a help-seeker's dignity is rejected outright, regardless of the metric it would improve.

**Article VIII — No one is made discoverable without cause.** A person becomes visible on WEI because they are actively seeking help, actively being recognized for giving, or represent an organization — never by default, and never permanently. (Full mechanics: §7 below, Volume 1 Profile & Visibility spec.)

**Article IX — Chance is never funded by contribution.** Any mechanism that selects a beneficiary partly by chance may never make paying more money — directly or indirectly — improve someone's odds. If a feature can't clear this test plainly, it doesn't ship until it can. (Applied to the Opportunity Hub's Random Draw method: Volume 1 §26 — a genuine non-monetary eligibility path must always be sufficient on its own.)

### 5a. Amendment

A constitution that can be quietly edited by whoever is writing that week's feature spec isn't one. Amending an Article requires:
1. An explicit founder decision, not an inferred one.
2. A logged Decision Register entry (Volume 2 §E) stating what changed and why.
3. No retroactive reinterpretation — if a past feature only complied under the old wording, that gets flagged for review, not grandfathered silently.

### 5b. Enforcement

- Every new feature is checked against the Articles before it enters the Decision Register — not after.
- Where a feature seems to conflict with an Article, that conflict is itself logged as a Decision Register entry, resolved in the Article's favor unless the founder explicitly amends the Constitution first.
- The Ethics Review Board (Volume 2 §A, Future Chapters Roadmap — Volume 8 §2) is the natural body to run this check once WEI is too large for one person to hold every feature in their head.

---

## 6. Core Values

- **Trust** — Everything is verifiable; trust is earned through accountability.
- **Transparency** — Every contribution has a traceable journey; every decision has a visible reason.
- **Community** — Collective action achieves what individuals cannot alone.
- **Dignity** — People are never reduced to their hardship. The platform must never encourage degrading content (pitiful photos/videos) as a price of receiving help.
- **Opportunity** — Immediate needs *and* future potential.
- **Hope** — Helping someone today creates tomorrow's helper.
- **Fairness** — Opportunity must never depend on wealth, influence, status, or popularity.

---

## 7. Earned Visibility (Article VIII, made operational)

Individuals are private unless a **state** — not a toggle — makes them visible. A profile is discoverable only when its owner is:

1. actively **seeking help**, or
2. **ranked on a leaderboard** they opted into, or
3. an **organization** (whose entire function is to be seen).

There is **no global "search for a person" feature, ever.** This is a hard rule, not a v2 nice-to-have. Visibility is always *scoped* to the context that requires it (a category queue, a specific leaderboard, a specific pool).

*(Full mechanics: Volume 1, Profile & Visibility spec.)*

---

## 8. What WEI must never become

❌ TikTok · ❌ Facebook · ❌ Instagram · ❌ GoFundMe · ❌ Kickstarter · ❌ Lottery · ❌ Gambling · ❌ Ponzi scheme · ❌ Political platform · ❌ Engagement-addiction machine.

No infinite scroll. No addictive mechanics. No engagement hacks. No unnecessary notifications. Users **accomplish tasks**, they do not endlessly consume content.

---

## 9. Platform Pillars

Community Support · Innovation & Startups · Opportunity Network · Community Commerce · Corporate Social Responsibility · Co-op Pools · Marketplace · Auctions · Transparent Payments · National Impact Ledger.

**Funding Lanes** — each with independent eligibility, verification, prioritization, payout, fraud controls, and waiting periods: Emergency · Medical · Education · Housing · Food · Small Business · Agriculture · Innovation · Everyday Needs · Community Projects.

---

## 10. Governance Model

- The platform **verifies.**
- The community **prioritizes.**
- The system **records.**
- Everything remains **auditable.**
- **No hidden decisions.**

⚖️ *Tension noted:* "the community prioritizes" vs. the Product Spec's deliberate hiding of raw queue position to prevent gaming. Resolved in **Volume 2 (Governance)** via a hybrid: donor-directed giving + a transparent-but-band-displayed prioritization for shared category funds. Reasoning lives there.

---

## 11. Reputation

Every participant carries reputation — individuals, companies, hospitals, schools, NGOs, government agencies, volunteers, merchants, verifiers, partners. Reputation is built on integrity, reliability, consistency, transparency, participation, and accuracy. Reputation is the foundation of trust and the input to prioritization and access (e.g., lane eligibility).

---

## 12. Money & Custody (Article IV, made operational)

> **The platform never custodies user funds.**

Every naira is either mid-transit through a licensed processor (Paystack/Flutterwave) or already at its destination (institution, retailer, recipient's bank account). No feature holds a balance beyond the seconds a transaction is in flight. The user-facing "wallet" is a **ledger view of completed transactions**, not a held balance.

This keeps WEI out of Mobile Money Operator licensing territory (₦2bn capital requirement) and *is itself the product's trust proposition*: WEI can show, transaction by transaction, that it never touched anyone's money as cash.

*(Full flows: Volume 2 & Volume 3.)*

---

## 13. Design Philosophy

Minimal · Professional · Calm · Accessible · Trustworthy · Focused · Fast · Purpose-driven. The interface serves the task, then gets out of the way.

---

## 14. AI Engineering Constitution (instructions to any builder)

You are not building another startup application. You are building **civic infrastructure.**

Every schema, endpoint, screen, workflow, permission model, audit log, transaction, verification step, governance rule, and notification must reinforce WEI's identity.

When several valid technical solutions exist, always choose the one that increases: **trust, clarity, auditability, privacy, fairness, community ownership, resilience, and long-term sustainability.**

- Never optimize for short-term growth if it reduces trust.
- Never optimize engagement through addiction.
- Never copy social-media mechanics unless they genuinely improve transparency.
- Prefer explicit workflows over hidden automation.
- Assume **tens of millions of users** and design accordingly: event-driven, versioned, observable, permission-based, traceable, privacy-aware, secure, scalable, resilient.

Every feature must answer: **"Will this make people trust WEI more?"** If no — redesign or reject.

---

## 15. Trust Before Growth

Growth is not success. **Trust is success.** Growth *follows* trust. Never sacrifice transparency for rapid user acquisition.

---

## 16. Volume Map

- **Volume 0** — This Constitution.
- **Volume 1** — Product Bible (features, journeys, the Profile/Visibility/Dashboard spec).
- **Volume 2** — Governance & Operations (verification, prioritization, moderation, appeals, fraud, SLAs).
- **Volume 3** — Technical Architecture (web + mobile, APIs, events, data, security, infra).
- **Volume 4** — UX & Design Bible.
- **Volume 5** — Business & Growth.
- **Volume 6** — AI & Automation.
- **Volume 7** — Testing & Production Readiness.
- **Volume 8** — Future Chapters Roadmap (not-yet-urgent ideas: Trust Levels, Ethics Review Board, Open Trust API, Impact Scores, Internal Rule Engine, Geographic Impact Maps, Impact Seasons, Platform Health Metrics).

*This document is Volume 0. It changes only by deliberate constitutional amendment (§5a).*
