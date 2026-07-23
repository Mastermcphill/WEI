# WEI Governance & Stewardship

*The chapter flagged as the single highest-value addition to this whole build. Everything below assumes the WEI Constitution as its foundation — this document is about who applies it, and how.*

---

## 1. Who Governs

Three layers, deliberately unequal in weight:

- **Founder / Leadership** — holds final authority, makes Tier 1 decisions (below), and is the only layer that can amend the Constitution.
- **Ethics Review Board** — reviews high-impact features before launch. Can be one person (the founder) in year one and still function as a real gate, as long as the review actually happens and gets logged — the workflow matters more than the headcount at first.
- **Community input channels** — surfaced through appeals, feedback, and (once it exists) the Open Trust API's public data — informs decisions without holding a vote over them. WEI is not a democracy; it's a platform earning trust through consistent behavior, and that distinction is worth keeping explicit so nobody's surprised later.

## 2. Decision Tiers

| Tier | Examples | Who decides | Logged where |
|---|---|---|---|
| Tier 1 — Founder decisions | Naming, branding, account types, feature scope | Founder/Leadership alone | Decision Register |
| Tier 2 — Ethics Review | New voting systems, new fundraising mechanisms, AI-driven decisions, national campaigns | Ethics Review Board | Decision Register + Ethics Review sign-off |
| Tier 3 — Community-affecting policy | Changes to Trust Engine weighting, Co-op Pool rules, voting-weight formulas | Ethics Review Board, informed by community feedback channel | Decision Register + public change note on the Trust Ledger |

The test for which tier a decision belongs to: **does it change how the platform decides who gets help, who gets heard, or who gets trusted?** If yes, it's at least Tier 2, regardless of how small the code change looks.

## 3. How Founder Decisions Evolve

Nothing in the Decision Register is permanently frozen — the Constitution's Article-level rules are the only truly immutable layer. An ordinary Decision Register entry can be revisited when:
- Its own "Future Review Criteria" field (already part of the Register's schema) is triggered
- It's shown to conflict with a Constitutional Article after the fact
- Real-world outcomes (fraud rate, appeal volume, user harm reports) suggest it isn't working

Revisiting a decision creates a **new** Decision Register entry that references the old one — the history stays visible rather than being edited away.

## 4. Appeals

Anyone flagged, limited, or declined by the Risk Engine, a moderator, or a verification reviewer gets a path to be heard by a human — this is Article VI of the Constitution made operational:

1. **Notification** — the person is told they've been flagged and given a general reason category (e.g., "verification could not be completed," "unusual account activity") — not the specific detection signals that triggered it, since detailing those teaches evasion without helping a legitimate user.
2. **Appeal request** — a simple form: what happened, supporting context, optional documentation.
3. **Human review** — a reviewer who was not involved in the original decision looks at it fresh.
4. **Outcome + log** — decision recorded, reasoning logged internally (even if not shown in full to the user), and fed back into Risk Engine tuning if it reveals a false-positive pattern.

## 5. Moderator Accountability

- Every moderation action is logged per individual moderator, not just per organization or team (this is already implied by the Team Accounts roles in the platform spec — worth making explicit here that logging is mandatory, not optional).
- Moderators do not review cases where they have a personal or financial connection to the person or organization involved (see Conflicts of Interest, below).
- Overturned decisions are tracked per moderator. A pattern of overturned calls triggers review of that moderator's judgment, not just the individual case.

## 6. Conflicts of Interest

- No moderator, verifier, or Ethics Review Board member may review or approve a case, campaign, or organization they, their family, or an organization they hold a financial stake in are connected to.
- Declared conflicts are logged, not just self-managed quietly — a simple disclosure record is enough at small scale, but it needs to exist from day one rather than being retrofitted after a real conflict causes a problem.

## 7. Annual Transparency Report

Published once a year, publicly, pulling together:
- Trust Ledger totals for the year (§2 of the platform spec)
- Impact Fund distribution (§27)
- CSR Hub aggregate statistics (§24)
- Fraud/Risk Engine outcomes: flags raised, confirmed, overturned on appeal
- Moderation accountability summary (aggregate, not per-moderator identity)
- Any Constitutional amendments or Tier 2/3 decisions made that year, with reasoning

This is the natural once-a-year moment where the Decision Register, the Trust Ledger, and this governance chapter all come together into one public document — worth treating as a flagship deliverable, not an afterthought compliance exercise.
