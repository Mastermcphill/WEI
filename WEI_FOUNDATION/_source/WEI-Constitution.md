# The WEI Constitution

*This document sits above the platform specification, not inside it. Where any feature, decision, or future addendum conflicts with an Article below, the Article wins — the feature gets redesigned, not the Constitution. This is the test every future design decision is checked against, including everything already built in the platform spec.*

---

## Preamble

WEI exists to move real help to real people, transparently, without extracting trust it hasn't earned. Everything below follows from that one sentence.

---

## The Articles

**Article I — People before profit.**
No feature is approved because it is profitable if it is not first good for the people it touches.

**Article II — Trust before growth.**
User acquisition never justifies a shortcut on verification, transparency, or safety.

**Article III — Transparency before convenience.**
If a feature is easier to build by hiding how money or decisions move, it gets rebuilt, not shipped.

**Article IV — WEI never profits from idle donated money.**
No feature may earn WEI money, interest, or advantage from funds sitting in transit, held, or delayed. This is already load-bearing in the platform's payment architecture — the no-custodial-wallet rule exists *because* of this Article, not the other way around.

**Article V — Every public metric must be independently auditable.**
A number on the Trust Ledger that cannot be traced to a real transaction does not get published, no matter how good it looks.

**Article VI — Every moderation decision must be reviewable.**
No flag, ban, limitation, or fund freeze is final without a path for the affected person to be heard by a human.

**Article VII — Dignity outranks engagement.**
A feature that increases time-in-app, clicks, or retention at the cost of a help-seeker's dignity is rejected outright, regardless of the metric it would improve.

**Article VIII — No one is made discoverable without cause.**
A person becomes visible on WEI because they are actively seeking help, actively being recognized for giving, or represent an organization — never by default, and never permanently.

**Article IX — Chance is never funded by contribution.**
Any mechanism that selects a beneficiary partly by chance may never make paying more money — directly or indirectly — improve someone's odds. If a feature can't clear this test plainly, it doesn't ship until it can.

*(Articles I–VII are the founder's original list, lightly formalized. Articles VIII and IX are proposed additions — they're not new ideas, they're existing hard rules from elsewhere in this build [the earned-visibility model and the Opportunity Hub eligibility guardrail] promoted to constitutional status because they're exactly the kind of thing a constitution exists to protect. Worth confirming these belong here rather than treating them as ordinary feature rules.)*

---

## How This Is Enforced

- Every new feature is checked against these Articles before it enters the Decision Register — not after.
- Where a feature seems to conflict with an Article, that conflict is itself logged as a Decision Register entry, with the reasoning for how it was resolved, resolved in the Article's favor unless the founder explicitly amends the Constitution first (see below).
- The proposed Ethics Review Board (see the Future Chapters Roadmap) is the natural body to run this check once WEI is too large for one person to hold every feature in their head.

## Amendment

A constitution that can be quietly edited by whoever is writing that week's feature spec isn't one. Amending an Article requires:
1. An explicit founder decision, not an inferred one
2. A logged Decision Register entry stating what changed and why
3. No retroactive reinterpretation — if a past feature only complied under the old wording, that gets flagged for review, not grandfathered silently
