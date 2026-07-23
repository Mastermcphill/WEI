# WEI — Platform Specification (v2)

*Working title "GLOBAL" has been superseded by "WEI" per the Founder Design Addendum (§30 onward). This spec covers the full feature set as requested — no phased cuts — with build-sequencing notes flagged inline where relevant. Sections 1–19 are the original core spec; sections 20 onward integrate the Founder Design Addendum. Where the addendum reverses an earlier decision, it's flagged explicitly and logged in the Founder Decision Register (§30) rather than silently overwritten — everything else from the addendum is treated as approved, as instructed.*

**Companion documents** (kept separate deliberately, not folded into this file):
- `WEI-Constitution.md` — the immutable founding principles every feature is checked against
- `WEI-Governance-and-Stewardship.md` — who governs, appeals, moderator accountability, annual transparency reporting
- `WEI-Platform-Economics.md` — revenue streams, cost centres, sustainability model
- `WEI-Future-Chapters-Roadmap.md` — Trust Levels, Ethics Review Board, Open Trust API, Impact Scores, Internal Rule Engine, Geographic Impact Maps, Impact Seasons, Platform Health Metrics

---

## 1. Core Principle: Earned Visibility

Nobody is discoverable by default. Visibility is not a setting a person turns on — it's a **state the platform puts you into** based on what you're doing right now. This is the single rule everything else in this spec derives from:

> **A profile becomes visible to other users only when its owner is actively doing one of three things: seeking help, appearing on a leaderboard, or existing as an organization.**

Everyone else — the vast majority of users at any given moment — exists on the platform, is counted in the public numbers, and cannot be found, searched, or clicked on by anyone but themselves.

This does two things at once: it protects ordinary donors and quiet supporters from being approached, followed, or harvested — which was your original instinct — while still letting help-seekers, organizations, and top contributors be seen for the specific purpose that requires it.

---

## 2. Public Aggregate Counters — the "Trust Ledger"

This satisfies wanting people to *feel* the size of the platform without exposing anyone. A permanent, always-visible public page (also surfaced on the homepage as a live strip):

| Metric | Example display |
|---|---|
| Total members | 214,830 |
| People currently seeking help | 3,214 |
| Verified NGOs | 187 |
| Corporate CSR partners | 42 |
| Government agencies | 6 |
| Marketplace Partners | 58 |
| Funded this month | ₦48.2m |
| Cases resolved (all time) | 11,406 |
| Active Co-op Pools | 1,240 |
| Items delivered via Co-op Pools (all time) | 6,830 |
| WEI Impact Fund balance | ₦9.6m |

No names, no photos, no links — pure counters. Update live or on a short delay. This becomes your credibility page (pairs naturally with the revenue-transparency page from the earlier conversation).

---

## 3. Account Types & Default Visibility

| Account type | Default discoverable? | Why |
|---|---|---|
| Individual — general member | No | Exists to give, browse, or wait; no reason to be found |
| Individual — active help-seeker | **Yes, while active** | The whole point of the request is to be seen |
| Individual — on a leaderboard | **Yes, while ranked / opted in** | They chose Public Champion visibility |
| NGO | Yes, always | Their function on the platform *is* visibility and credibility |
| Company (CSR / sponsor / advertiser) | Yes, always | Brand association is the point of being there |
| Government agency | Yes, always | Needs to be findable for partnership/CSR discovery |
| Foundation / University | Yes, always | Same as NGO |
| Investor | Yes as an account, but cannot browse individuals freely | Can be found; cannot cold-approach (see §7) |

Organizations are treated completely differently from individuals — they're on the platform specifically to be seen, sponsor, and be associated with impact. Individuals are the opposite: private unless a specific state changes that.

---

## 4. The Discoverability Engine (the actual logic)

Think of every individual profile as carrying a single computed flag, `is_discoverable`, driven by state — not a manual toggle a user can misconfigure:

```
is_discoverable = 
    has_active_help_request (medical, education, business, everyday, innovation)
    OR is_ranked_on_active_leaderboard
    OR is_member_of_ranked_circle  (joint/team leaderboard)
    OR account_type IN (NGO, Company, Government, Foundation, University)
```

When a help request closes (funded, expired, or withdrawn) or a leaderboard period ends and the person doesn't re-rank, `is_discoverable` flips back to false automatically. Nothing manual, nothing the user can forget to turn off.

Where someone becomes visible is also **scoped**, not global:
- A help-seeker is discoverable inside their category's queue/browse view (Medical, Education, etc.) — not via a general people-search bar.
- A leaderboard member is discoverable on that specific leaderboard and, if clicked, their full profile — not searchable by name outside that context.
- There is **no global "search for a person" feature** anywhere in the app. This is intentional and should stay a hard rule, not a v2 nice-to-have.

---

## 5. Universal Profile Shell (applies to every account type)

Every account — individual or organization — gets a profile the moment they sign up, editable anytime, whether or not anyone can currently see it.

**Required at signup:**
- One profile photo (individuals: real photo, face visible, tied to verification; organizations: logo)
- Display name (individuals can use first name + last initial if they prefer; full legal name is captured privately for verification, never shown)
- General location (city/LGA — never exact address)
- Account type badge

**Optional, editable anytime:**
- Short bio
- External links: Website, Instagram, TikTok, X, Facebook, LinkedIn (icon row, opens externally — the app never hosts video and caps photos, so anyone wanting to show more shares it here)
- Phone/WhatsApp visibility toggle (off by default, matches the original "no accidental doxxing" instinct)

No photo galleries, no in-app video upload. This keeps the app itself lightweight and keeps the "richer story" layer (photos of the situation, video testimony, workshop footage) on platforms built for it — the app links out.

---

## 6. The "Need Help" Profile — full design

This is the profile that has to work hardest, so it gets the most structure. The goal is **compelling without being pitiful** — specific, hopeful, verifiable — which is also what performs best for actual giving behavior (people give more to specific stories with a clear "after," not vague suffering).

**Header block**
- Photo (required)
- Name / general location / age or age range
- Category badge (🏥 Medical · 🎓 Education · 💼 Small Business · 🏠 Housing · 📱 Everyday Needs · 💡 Innovation)
- Verification badge: *Verified*, *Pending Review*, or *Institution-Confirmed* (hospital/school name shown once confirmed)
- Urgency flag, only for the Emergency Lane

**The story — structured, not a blank text box**
Three short guided prompts instead of one intimidating essay field. This keeps quality consistent and stops the page from becoming a wall of pleading text:

1. **My situation** — what happened, where things stand now
2. **What I need** — the specific ask, in plain terms
3. **What this changes** — the forward-looking "after" (this is the piece most requests skip, and it's the part that actually moves people to give)

Optional fourth field: **A bit about me** — one humanizing detail unrelated to the ask (occupation, what they used to do, a hobby). Small, but it's what turns "a case" into "a person."

**The ask block**
- Goal amount / Raised / Remaining
- Progress bar
- Time remaining in this funding cycle
- Number of individual supporters (not amounts, to avoid ranking pressure on small donors)
- "Payment goes directly to [Hospital/School/Supplier name]" line wherever applicable — this is your fraud-trust signal, carried over from the earlier conversation

**Case Updates** (this is the actual engagement engine)
A short, low-effort update log the requester can post every few days — one line of text, one optional photo. Supporters who backed the case get a light notification. This is the single highest-leverage feature for making the page feel alive without turning it into a social feed — it's used successfully by every major crowdfunding platform, and it gives returning donors a reason to check back and give again.

**Action row**
`Support This Case` (direct) · `Give to the [Category] Fund` (community) · `Share` (external only) · `Report`

**Contact**
No in-app messaging to help-seekers. If they've added a WhatsApp/phone or social links, those are the only path — same rule as everyone else.

---

## 7. Innovation & Startup Profile (variant)

Same shell, different purpose and a different discoverability rule: an Innovation profile stays discoverable for as long as its status is "seeking," not tied to a leaderboard — because the entire point is to be found by companies, investors, and government.

**Additional fields:**
- Problem being solved / stage of development
- Prototype photos (up to 3, no gallery beyond that)
- Team, skills
- Funding goal (grant-style, no equity language anywhere on this page — keep that boundary explicit in the copy itself, not just the backend)
- **Looking For** tags: Angel Investor, Corporate Partner, Manufacturing Partner, Mentor, Technical Co-founder, Research Institution, Pilot Customer, Government Partner, Grant Opportunity

**Contact mechanism:** `Request Introduction` only. The org's request goes to the founder; founder accepts, declines, or asks for more info. Nobody gets contact details without explicit consent — this was the strongest idea in the original conversation and should not be diluted anywhere in the build.

---

## 8. Supporter / Donor Profile — the Contribution Passport (private by default)

Visible only to the owner unless they're actively ranked on a leaderboard (in which case only the leaderboard-relevant slice — name/photo/rank — is shown, not the full passport).

- Member since / consistency streak
- Total contributed (private figure, shown to self only)
- Cases supported, by category
- Eligibility status ("You're eligible to post in the Small Business Lane" — based on 3 months of consistent giving)
- Badges: Verified Volunteer, Community Mentor, etc.
- **Visibility preference, set globally and overridable per donation:** Anonymous / Named / Public Champion
- Leaderboard opt-in — separate switch from "Named," since someone can be named on a receipt without wanting to be ranked

---

## 9. Organization Profile (NGO / Company / Government / Foundation / University / Investor)

Public and browsable by default — this is how companies and advertisers "become seen" as donors/partners, exactly as intended.

- Logo, name, verified badge, type tag
- Mission / description
- Sector tags (Health, Education, Agritech, Clean Energy...) — powers Innovation Hub matching
- Public impact record: funds/campaigns sponsored, aggregate cases supported (no linking to individual beneficiaries unless that individual separately opted into Public Champion / joint recognition)
- "In partnership with [Company]" badge, displayed on the cases or funds they've sponsored — this is the CSR visibility mechanism
- External links: website, LinkedIn, press
- Downloadable CSR impact report (ties into the monthly revenue/allocation transparency page from the earlier conversation)

Investors get this same public organization profile, but browsing individual Innovation profiles and initiating contact is still gated through `Request Introduction` — being a visible organization does not grant a right to message individuals directly.

---

## 10. Leaderboards & Circles

- **Category leaderboards** — Top Supporters this month, by category (Education, Medical, etc.)
- **Joint/Circle leaderboards** — users can form or join a Circle (church group, alumni association, company staff group); the Circle's combined giving ranks as a unit, and appearing on a Circle leaderboard surfaces the individual only within that leaderboard's context
- **Recognition Wall** — opt-in, all-time top contributors
- Appearing on any leaderboard flips `is_discoverable` to true for that profile, scoped to that leaderboard
- Opting out removes future ranking and re-hides the profile going forward; whether past monthly leaderboard snapshots stay archived (without becoming re-linkable) is a policy call worth deciding explicitly before launch rather than defaulting silently either way

---

## 11. Dashboards by Role

**Individual — Supporter (default view for most users)**
Category browser · My Impact panel (Passport summary) · Active pledges · Category funds · My Circle · My Co-op Pools (queue position, paid-in %, partner catalog) · Leaderboard status · Notifications

**Individual — Active Help-Seeker** (appears in addition to the above while a request is open)
Request status · Supporters received (count, not identities, unless donor chose Named/Public) · Update composer · Edit request · Estimated queue position (general banding — "high priority," "in review" — not an exposed raw score that invites gaming)

**Organization (NGO / Company / Government / Foundation)**
Sponsorship & campaign management · Innovation Hub browser + Request Introduction inbox · Impact reporting / exports · Verification badge management · CSR report generator

**Marketplace Partner** (retailers fulfilling Co-op Pools and Auctions — an extension of the Organization dashboard, not a separate account type)
Incoming Co-op fulfillment orders · Auction listing management (partner-donated stock) · Bulk-discount agreement terms · Order/delivery tracking · Referral commission statement · Ad Performance panel (§15)

**Internal — Verification & Admin (not user-facing, but must exist in the build from day one)**
Case verification queue · Fraud/report review · Institution partnership records (hospitals, schools, suppliers) · Payout approvals · Leaderboard integrity monitoring · Co-op Pool oversight (dropout/standby management, paid-in threshold exceptions, partner fulfillment disputes) · Auction moderation (item legitimacy, proceeds routing)

---

## 12. Field-Level Visibility Matrix

| Field | Individual (default) | Individual (active help-seeker) | Individual (on leaderboard) | Individual (in a Co-op Pool) | Organization |
|---|---|---|---|---|---|
| Photo | Self only | Public (in category) | Public (on leaderboard) | Pool members only | Public |
| Full legal name | Self only (backend verification) | Self only | Self only | Self only | Public |
| Display name | Self only | Public | Public | Pool members only | Public |
| Location (general) | Self only | Public | Hidden unless relevant | Pool members only | Public |
| Story / bio | Self only | Public | N/A | N/A | Public |
| Funding ask & progress | N/A | Public | N/A | N/A | N/A |
| Total contributed | Self only | N/A | Rank + amount if opted in | N/A | Public |
| Social links | Self only | Public if added | Public if added | N/A | Public |
| Phone / WhatsApp | Self only, toggle | Off by default, owner toggle | Off by default | Off by default | Public if provided |
| Case updates | N/A | Public to supporters | N/A | N/A | N/A |
| "Looking For" tags | N/A | Public (Innovation only) | N/A | N/A | N/A |
| Co-op paid-in % toward threshold | N/A | N/A | N/A | Pool members only | N/A |
| Co-op completion record | Self only | N/A | N/A | Pool members only (§17) | N/A |

---

## 13. Safety & Editing Rules

- Every profile, of every type, is editable by its owner at any time — nothing is locked after signup.
- No exact address, ever, on any profile — general location only.
- No in-app messaging between individuals, ever. All contact is either consent-gated (`Request Introduction`) or happens off-platform via links the person chose to add.
- Verification data (BVN/NIN, legal name, documents) lives entirely in the backend verification pipeline — it is never rendered on any profile, public or private, and is not the same thing as "the profile."

---

## 14. One build-sequencing note

You asked for the full feature set from day one, and this spec covers it — nothing here is cut. The one thing worth deciding deliberately rather than by default: you can build the **entire schema and design above now** and still choose to *release* lanes progressively (e.g., turn on Medical and Education first, leave Innovation Hub and Circles dark for a few weeks) without changing a single field in this spec or touching the codebase twice. That's a launch-sequencing decision, not a scope decision — worth deciding on purpose rather than shipping everything live simultaneously on day one by default.

---

## 15. Advertising System

Ads have to coexist with a platform whose entire value proposition is trust and dignity — so placement matters more than volume here. Two distinct ad products, not one generic banner system:

**Tier 1 — Sponsor/Partner placements** (ties directly to the Organization profile in §9)
- "This category is supported by [Company]" banner on category browse pages
- "In partnership with [Company]" badge on funded cases where a company co-sponsored the fund
- Logo placement on the Trust Ledger / stats page (§2), directly next to the revenue figure it corresponds to
- These read as *credibility*, not clutter — a company's presence here is the CSR visibility mechanism itself, not an interruption

**Tier 2 — Standard clickable ad units** (for advertisers without a CSR/partner relationship)
- Home feed interstitial — one ad card every N cards of scroll, visually distinct with a clear "Sponsored" label
- Footer placement on category browse pages
- Trust Ledger / stats page
- Organization discovery directory

**Hard no-placement zones** — ads never appear on:
- Any individual "Need Help" or Innovation profile page
- The donation/payment flow or receipt screen
- Case verification or fraud-report screens

The reasoning: putting a clickable ad next to someone's medical emergency undercuts the exact trust you're trying to build. Keep ad inventory in the browsing/discovery layer, never in the help-seeking layer.

**Mechanics**
- All ad units are clearly labeled ("Sponsored" / "Ad"), open externally (in-app browser or system browser — pick one and stay consistent), and log a click event
- Frequency capping (e.g., max 1 ad per screen of scroll) to protect the "clean, task-focused" feel from the original vision
- Organizations get an **Ad Performance panel** in their Organization Dashboard (§11): impressions, clicks, CTR
- Every naira of ad revenue is auditable back into the monthly Trust Ledger allocation report — this is a differentiator worth keeping loud, not buried in a settings page

---

## 16. Retention & Daily-Engagement Features

Reasons to open the app more than once a day, without turning it into a feed people scroll mindlessly:

- **Daily Impact Snapshot** (push notification) — "₦2.3M raised today · 14 students funded this week." Cheap to build, reinforces the platform's scale using data you're already surfacing on the Trust Ledger.
- **Case Update subscriptions** — supporters get notified when someone they backed posts an update (§6). This is the single highest-retention mechanic used by every major crowdfunding platform — give people a reason to come back and check on someone they helped.
- **Giving streaks** — "6 weeks in a row" — legitimate gamification tied to the existing Contribution Passport (§8) and Small Business Lane eligibility rules, not a prize mechanic.
- **Today's Priority Case** — one curated, verified case spotlighted per category per day. Gives people a reason to check in even without a push notification.
- **Leaderboard movement alerts** — "You moved to #12 on the Education leaderboard" — only for users who opted into Public Champion visibility (§8), respecting the privacy model already built.
- **Milestone celebrations** — "The Sewing Machine Fund just hit 90%" — completion-bias is one of the strongest, best-documented drivers of crowdfunding behavior.
- **Circle activity feed** — "Your Circle gave ₦45,000 this week — 3 more to reach the goal." Social proof, but bounded to an opt-in group rather than a public feed.
- **Weekly personal impact recap** — a short summary of what someone's giving funded that week, pulling from Case Updates they're subscribed to.
- **Category-filtered new-case alerts** — "3 new verified Medical cases near you."

All of these are proven, non-monetary engagement levers (progress, updates, streaks, recognition) — none of them require a prize, a draw, or a payout mechanic to work.

---

## 17. Co-op Pools — Rotating Group Purchase for Household Equipment

This replaces the earlier pooled-reward-pool concept with a compliant version: a **buying cooperative**, not a payout pool. The difference that matters legally and financially: nobody ever receives cash, and nobody ever receives more value than the group collectively puts in. Money goes straight to a retailer to buy a specific item on a member's turn — it's a purchase, not a prize. Nobody "wins" a Co-op Pool — they *reach their turn*, which was guaranteed to them the day they joined.

### The rule that keeps it safe
> **Every member of a Co-op Pool receives exactly one item during the cycle. The order is set once, transparently, at the start. Nobody is ever excluded, and nobody ever receives more than the pool collectively contributes.**

This is the same logic that makes traditional ajo/esusu work safely: it's zero-sum among members, just spread out over time.

### Pool structure — sized by item value
- Pools are organized by **item category and price tier** — the contribution level and group size are derived from the item's value, not fixed platform-wide. The math: `group size ≈ item cost ÷ contribution amount ÷ target cycle length`. A ₦20,000 phone pool at ₦200/week targeting a 20-week cycle needs a small group; a ₦150,000 fridge pool at the same rate needs a much larger one or a longer cycle. Size each tier deliberately so nobody's waiting two years for a sofa.
- **Categories at launch:** Phones & Electronics · Furniture (bed, sofa, wardrobe) · Kitchen Equipment & Utensils · Home Appliances (AC, fridge, washing machine, generator) · Educational Equipment (laptops, tablets — ties into the Education Lane) · Mobility & Accessibility items (wheelchairs, mobility aids — ties into the Everyday Needs lane). Each category can carry multiple price tiers (e.g., "Phones — Entry," "Phones — Mid-range").

### Turn order
- Set once at pool formation, shown to every member from day one — a transparent one-time random shuffle or first-come-first-served by join order.
- Voting is allowed only over **sequencing**, never over exclusion — members can vote to move someone up for genuine urgency, but nobody's guaranteed position can ever be voted away.
- Live order and running pool total are visible to all members of that pool.

### The minimum-paid-in threshold — this replaces the "non-flight" rule
Rather than a payment obligation that kicks in *after* someone receives their item, cap how much of any item is ever effectively "on credit" from the group:
- A member becomes eligible to receive their item once they've personally paid in a set minimum share of its cost (e.g., 60–70%) — same logic as a deposit on layaway.
- Any remaining balance is paid afterward as a straightforward installment plan on something they already possess — a normal hire-purchase arrangement, not a pool-solvency dependency.
- This caps the platform's exposure to any one member disappearing after receiving an item, without needing a punitive post-receipt payment period — the group is never more than 30–40% "exposed" on any single member at any time.
- Members who reach the end of their payment plan without completing it simply don't get a second item until the balance clears — no penalty framing needed, it's the same logic as any layaway default.

### Handling dropouts before their turn
- A **standby list** — new sign-ups queue as alternates who can fill a vacated slot, keeping the schedule intact for everyone still in the pool.
- Members who leave before their turn get contributions refunded at the next natural break point.

### Co-op completion record (replaces "winning history")
A track record of finishing what you started is genuinely useful trust data — but scoped, not broadcast:
- Visible to: the member themselves (always), and members of a pool they're currently in or applying to join (relevant context for a group deciding whether to let someone in).
- **Not visible platform-wide** — this follows the same earned-visibility principle as the rest of the app (§1, §4): a stranger browsing unrelated pools has no reason to see it, but someone about to pool money with this person for months does.
- Tracks: cycles completed, payment plans finished on schedule vs. defaulted, total contributed — framed around reliability, not "wins."

### Auctions — donated & surplus items
A separate, simpler mechanic for items that arrive as one-off donations rather than through a funded pool: Marketplace Partners can list surplus/display-unit stock, and individuals can donate items they no longer need, for a straight auction — highest bid wins, pays what they bid, item ships. No chance element here at all, so none of the lottery-adjacent concerns apply — it's a direct sale, same as any auction house or eBay listing.
- Auction window (e.g., 48–72 hours), visible bid history, no reserve gaming.
- Proceeds route to the Trust Ledger community fund (partner-donated items) or to the original owner minus a platform fee (individual-donated items) — the donor chooses which at listing time.
- Gives Marketplace Partners another visibility channel beyond sponsor placements (§15) and Co-op fulfillment.

### Partner fulfillment — where the discount and revenue come from
On a member's turn, the pooled amount is paid **directly to a partner retailer**, not to the member as cash:
- Partner retailers sign on as **Marketplace Partners** — an extension of the Organization/Company account type (§9) and the sponsor tier (§15).
- Guaranteed bulk order volume earns members a negotiated discount versus retail price.
- The platform takes a small, transparent referral/affiliate commission per fulfilled order, feeding the Trust Ledger (§2) the same way ad and CSR revenue does.
- Money moves platform → retailer for a specific purchase, not platform → individual as cash — this sits within normal merchant payment rails and avoids the wallet/custodial-fund licensing issue flagged earlier in this project.

### Pool dashboard
- My position in the queue, estimated turn date, running pool total, my paid-in percentage toward the threshold
- Partner catalog for that pool's category/tier
- Notifications: "Your turn is in 3 weeks," "Ada just received her sofa from Pool #482" — a strong daily-engagement mechanic (§16)
- Aggregate Co-op Pool activity feeds the public Trust Ledger (§2) without exposing individual pool membership outside the pool itself.

---

## 18. Payments & Money-Flow Architecture

This pulls together every money-movement decision made across this spec into one picture — the thing a payments partner or engineer will ask for first.

### The one rule everything else follows
> **The platform never custodies user funds.** Every naira in motion is either mid-transit through a licensed payment processor or already at its destination (an institution, a retailer, or a recipient's own bank account). No feature holds a balance on the platform's books beyond the seconds a transaction is in flight.

This single rule is what keeps the whole system out of Mobile Money Operator licensing territory (§ earlier regulatory discussion — MMO licensing requires ₦2bn capital and is reserved for platforms that hold customer funds/issue wallets). Route everything through a partner like Paystack or Flutterwave, and the "wallet" every user sees is a ledger view of completed transactions, not a balance the platform is holding.

### Money flows, by feature

| Feature | Flow | Notes |
|---|---|---|
| Community Fund donation | Donor → Processor → Category fund → Institution/supplier | Never sits in a platform-held balance |
| Direct donation to a case | Donor → Processor → Recipient's bank account (or institution) | Platform fee taken as a transaction-level cut at the processor, not deducted from a held balance |
| Co-op Pool contribution | Member → Processor → Escrow-style sub-account held **by the processor**, not the platform | Released to the Marketplace Partner once a member crosses the paid-in threshold (§17) |
| Co-op Pool fulfillment | Processor sub-account → Marketplace Partner | Platform receives its referral commission from the partner separately, as an ordinary B2B invoice |
| Auction proceeds | Winning bidder → Processor → Trust Ledger fund or original owner, minus platform fee | Same processor rails as any other transaction |
| Ad revenue | Advertiser → Platform (standard B2B invoicing, unrelated to user funds) | Feeds the Trust Ledger allocation report (§2) |

### Why this matters beyond compliance
Every one of these flows is independently auditable and maps directly onto a line in the Trust Ledger's monthly allocation report (from the original revenue-transparency idea). That's not just a compliance nicety — it's the actual product differentiator: a platform that can show, transaction by transaction, that it never touched anyone's money as cash is a very different trust proposition than one that says "trust our numbers."

### One thing to confirm with a payments partner before build
The Co-op Pool escrow sub-account (holding contributions until a member crosses their paid-in threshold) is the one flow in this table that needs explicit sign-off from whichever processor you choose — most support this as a standard "split payment" or "sub-account" feature, but confirm before designing the engineering around it rather than after.

---

## 19. Sign-Up, Sign-In & Account Uniqueness

> **⚠ Superseded by the Founder Design Addendum — see WEI-DEC-0001 in the Decision Register (§30).** The addendum specifies email + password + PIN as the registration model, reversing the no-email design below. The reframe and Sybil-resistance logic in this section still stand and are carried forward unchanged — only the credential type changes. Flagging this because it directly reverses a decision made earlier in this same design process; if intentional, no action needed.

### The reframe (still holds)
"How does someone prove it's them" and "how do we stop one person from being ten voters" are two different problems. Most sign-up designs try to solve the second one by making account creation hard — but that mostly just annoys real users while doing little against someone determined to create sockpuppets. The second problem is much more effectively solved at the point where an account's actions actually matter (voting, queue position), not at the signup form.

### Sign-up / sign-in — per addendum
- **Registration:** Email (login identifier only, no verification email sent), Password, 4-digit PIN, Display Name, Full Name, Date of Birth, Profile Picture. No OTP, no SMS, no third-party auth (Google/Apple/Facebook login explicitly excluded).
- **Login:** Email + Password for session access. The 4-digit PIN gates sensitive actions specifically — donations, voting, posting requests, changing password, editing profile, updating payment info, withdrawals, account deletion, recovery settings — rather than being required for every login. This two-tier friction model (low friction to browse, higher friction to act) is a good pattern to keep regardless of the credential debate.
- **Recovery — four methods, addressed the gap flagged earlier:**
  1. Recovery Token — regenerable, old token invalidated on regeneration
  2. Three self-written security questions (no predefined list)
  3. Trusted device recognition — recovery permitted from a previously approved, logged-in device
  4. Manual WEI review — human fallback for exceptional cases
  
  This is a real improvement over the self-custodied-recovery-code-only design proposed earlier — the manual review path specifically closes the "permanently locked out with no support path" gap that was flagged as the biggest risk of a no-email system. Worth keeping even if email is later reconsidered.
- **Recovery Centre** (Settings → Security → Recovery Centre): current token, regenerate, downloadable Recovery Kit (PDF with WEI ID, token, security question prompts — **not answers**), trusted devices, active sessions, login history.

### The actual fix for sockpuppet self-voting (unchanged, still the load-bearing part)
- **New/unverified accounts carry little to no vote weight by default.** A freshly created account with no history simply doesn't move a queue, regardless of how many exist.
- **Vote weight scales with earned trust** — account age, Contribution Passport history (§8), and a verified distinct payment method.
- **Payment-method fingerprint dedup** via the existing payment processor — a sockpuppet only works if the attacker also controls a separate real bank account or card.
- **Hard rule:** a request owner's own account is always excluded from influencing their own case.
- **Behavioral cluster detection** — this is now formalized as the Risk Engine in the addendum (§20) rather than a bolt-on idea, which is a good evolution: same principle, more structure.

---

## 20. Trust Engine & Risk Engine

Formalizes and extends the Sybil-resistance logic from §19 into a standing platform system rather than a one-off design decision.

**Trust Engine** — the platform never asks "who are you," it asks "how trustworthy has this account become." Trust accrues from: time on platform, donation history, positive participation, successfully completed requests, honest behavior, reputation, community contribution, moderator history. This is the Contribution Passport (§8) generalized into a first-class scoring system that feeds every gated feature in this spec — vote weight, Co-op Pool eligibility, Small Business Lane posting rights, Opportunity Hub eligibility (§26).

**Risk Engine** — internal, not user-facing. Signals monitored:
- Similar profile pictures or names across accounts
- Same date of birth across accounts
- Multiple accounts on the same device
- Same payout destination across accounts
- Behavioral anomalies, device changes, IP anomalies, mass voting

**Critical design rule: signals generate moderation flags, not automatic bans.** A human or a review queue makes the call. This deliberately protects legitimate shared-device households (siblings on one family phone, a cybercafé) from being caught by a blunt rule — risk score goes up, account gets more scrutiny, but nothing is auto-terminated on a single signal. This is a meaningfully better design than a hard block, and it's the right call to keep.

---

## 21. Extended Account Types

Builds on the Organization profile (§9) with more structure and three genuinely new account categories.

**Organization Accounts** — become **Organization Cards**. Registration: Org name, industry, country, state, representative, email, password, PIN, logo, website, description, social links. Start **Unverified**; verification is manual (CAC registration, government letters, hospital registration, university accreditation, NGO registration) and grants a Verified Organization badge — consistent with the verification-badge pattern already used on Need-Help profiles (§6).

**Team Accounts** — organizations support multiple logged-in users under one Organization Card, with roles: Owner, Administrator, Finance, Campaign Manager, Content Manager, Viewer. All actions logged per user, not just per organization — this matters for accountability once CSR reporting and campaign spend are involved.

**Government Accounts** — separate type, covering Federal, State, LGA, agencies, ministries, departments, authorities. Manually verified, same as organizations.

**Institution Accounts** — separate type, covering schools, hospitals, universities, NGOs, faith organizations, foundations, research institutions. These are the same institutions that already serve as the verification backbone for Need-Help cases (§6) — worth wiring their Institution Account directly into the case-verification workflow so a hospital confirming a bill and a hospital's public profile are the same underlying record, not two disconnected systems.

**Public Figure Accounts** (not "Celebrity Accounts" — the naming distinction is doing real work here) — for musicians, actors, athletes, authors, influencers, religious leaders, public intellectuals. Content is scoped to impact only — no entertainment feed. This keeps a public figure's WEI presence aligned with the platform's civic-impact identity (§29) rather than becoming a second Instagram.

---

## 22. Advertising: Partner Campaigns

Renames and extends the ad system in §15. The core placement rules from §15 (never on Need-Help profiles, never in the payment/verification flow) still apply — this section adds structure on top.

**Philosophy:** ads must never resemble social-media posts. They're **Partner Campaigns** — built by organizations, submitted for admin approval before going live, not self-serve instant publishing.

**Campaign types:** Sponsored Impact Cards, Partner Spotlight, Sponsored Recommendations, Impact Stories, Display Ads, Partner Pages (§23), Contextual Ads.

**Campaign Builder workflow:** Create → Preview → Submit → Review → Approve → Schedule → Publish → Analytics → Archive. This is a real production pipeline, not a form — worth building the admin review queue as a first-class internal tool alongside the case-verification queue already in §11's Internal dashboard, since both are "human reviews something before it goes live" workflows and can likely share infrastructure.

---

## 23. Impact Media Centre & Partner Pages

> **⚠ Flagging a likely conflict with an earlier explicit decision — see WEI-DEC-0002 (§30).** Earlier in this process you were explicit that WEI would not host video and would keep pictures minimal, with richer media living on linked external social profiles instead (§5). This section of the addendum introduces CSR Videos, Community Videos, Documentaries, and Videos on Partner Pages — genuine in-app video hosting. My best-guess reconciliation below assumes this is a **narrow, curated exception for verified organizations only**, not a reopening of video hosting platform-wide — but that's an assumption worth confirming, since video storage/bandwidth cost and moderation are a real, ongoing cost that individual profiles were deliberately designed to avoid.

**Impact Media Centre** — the one deliberately media-heavy section of the app, and the *only* one. Contains: Impact Stories, CSR Videos, Community Videos, Field Verification footage, Partner Campaigns, Innovation Stories, Documentaries, Success Stories. Content originates from verified Organizations, Institutions, Government, and Public Figure accounts — not from individual Need-Help or Innovation profiles, which stay on the photo-plus-external-link model from §5 and §6 unchanged. **No user-generated scrolling feed** — this is curated, admin-reviewed content, not an open upload pipe.

**Partner Pages** — every partner gets a mini-site: Overview, Impact, Projects, Campaigns, Media, Reports, CSR Statistics, Videos, Images, Opportunities, Analytics. This is the natural home for the video content above — scoped to verified partners, not general users, which is what makes the video-hosting exception narrow rather than a full reversal of §5.

---

## 24. CSR Hub, National Impact Rankings & Public CSR Database

Extends the Organization profile (§9) and Trust Ledger (§2) into a full CSR reporting product — this is genuinely a strong differentiator, since no existing Nigerian platform positions itself as the national CSR record.

- **CSR Hub** — every organization gets an Impact Profile: CSR statistics, communities served, money invested, and a breakdown across projects, scholarships, healthcare, environment, innovation, and volunteer hours, plus downloadable annual reports (extends the CSR report generator already in §11's Organization dashboard).
- **National Impact Rankings** — annual, by category: Top CSR Companies, Top Education Partners, Top Healthcare Partners, Top Innovation Partners, Top Agriculture Partners, Top Environmental Organizations, Top NGOs. This is a leaderboard system for organizations, parallel to the individual/Circle leaderboards in §10 but with its own visibility rules — organizations are already public by default (§3), so there's no earned-visibility gate to design here, just ranking logic.
- **Public CSR Database** — searchable by company, state, sector, project type, year, community. Explicitly positioned for researchers to study CSR activity through WEI — worth deciding early whether this needs its own lightweight public API or stays a browsable in-app database only, since "researchers should be able to study CSR from WEI" implies external data consumption, not just browsing.

---

## 25. Innovation Exchange

Formalizes the Innovation & Startup Profile system (§7) as a named platform pillar with a wider participant set: innovators, researchers, founders, manufacturers, universities, angel investors, government, accelerators. Adds two structured flows on top of the existing "Looking For" tags and `Request Introduction` model:
- **Mentorship matching**
- **Grant matching**

Both should route through the same consent-gated `Request Introduction` mechanism already specified in §7 — the addendum doesn't change the core rule that nobody gets a founder's contact details without explicit consent, it just adds more categories of who can request an introduction. Keep the no-equity-language boundary from §7 firmly in place here too, since grant and investor matching sitting side by side is exactly where that boundary is easiest to blur by accident.

---

## 26. Opportunity Hub (replaces the bidding-based Auction model in §17)

> **⚠ Flagging a structural change and a risk nuance worth deciding deliberately — see WEI-DEC-0003 (§30).** This renames and restructures the Auctions subsection of §17. Two things changed, not just the name:
> 1. **Bidding is explicitly removed** — "Applications. Never bidding." The Auctions design in §17 was a direct sale (highest bid wins, pays what they bid) specifically because that structure has zero chance element and therefore zero lottery-law exposure. Applications-plus-selection reopens the question of *how* winners are chosen — see the Random Draw point below.
> 2. **Scope expanded far beyond household items** — Opportunity Hub covers scholarships, jobs, internships, healthcare, and agricultural equipment alongside phones, laptops, TVs, generators, and solar kits. This is a much bigger surface than "surplus furniture from a partner."

**What it covers:** Scholarships, Phones, Laptops, TVs, Generators, Solar Kits, Business Equipment, Training, Jobs, Internships, Mentorship, Healthcare, Agricultural Equipment.

**Selection methods (partner chooses one per campaign at creation):**
- Community Choice
- Partner Choice
- Hybrid
- **Random Draw**

**Eligibility — explicitly no entry fees.** Eligibility comes from community participation: contribution history, Trust Score (§20), account age, previous Opportunity Hub history, Co-op Pool participation (§17).

**The one guardrail worth building in deliberately:** the earlier concern raised about the original pooled-reward-pool idea (§17's original framing, before it became Co-op Pools) was specifically about *paying to enter a chance-based draw* — consideration plus chance plus prize is the legal definition of a lottery in Nigeria. "No entry fees" removes the most direct version of that problem. But if **Pool participation** (a monetary signal) becomes a *dominant* factor in who's eligible for a **Random Draw** specifically, that starts to look like "contribute more, improve your odds in a draw" in substance even without a literal per-draw entry fee — which is the same underlying concern in a lighter disguise. Two ways to keep this clean:
- Make sure a genuine **non-monetary path to Random Draw eligibility exists** (verified volunteering, account tenure, referrals, completed Need-Help cases as a helper) — the same "no purchase necessary" principle legitimate sweepstakes use — so eligibility isn't reducible to how much someone has paid in.
- Keep this specific mechanic on the list for the lawyer conversation already recommended for the payments architecture (§18) — Random Draw plus any monetary eligibility factor is worth an explicit sign-off before launch, even though the redesign is meaningfully safer than the original version.

---

## 27. WEI Impact Fund

**50% of all advertisement revenue** automatically enters the WEI Impact Fund; the remaining 50% funds platform operations. Impact Fund dashboard displays: current balance, lifetime contributions, beneficiaries, distribution history, lives impacted, businesses started, students sponsored, medical cases supported. This becomes a new line in the Trust Ledger (§2) — updated below.

**Transparency rule:** Community Pool balances, Impact Fund balance, Partner Grant Funds, and Emergency Funds are all public. Internal operational accounts are never exposed. This is a clean, sensible line to draw — it matches the existing Trust Ledger philosophy (§2) of aggregate transparency without operational exposure.

*(Updating §2's table to add an Impact Fund row, consistent with this.)*

---

## 28. Platform Identity

Worth stating explicitly since it affects tone across every screen: **WEI is not a donation app, not a crowdfunding platform, and not a social network.** No reels, no stories, no user feeds, no follower counts, no endless scrolling — every design decision across this entire spec (the no-video rule in §5, the no-vote-count-of-small-donors rule in §6, the earned-visibility model in §1) already points in this direction; this section just makes the underlying identity explicit: WEI is a **Civic Impact Infrastructure Platform** connecting individuals, communities, organizations, businesses, government, NGOs, institutions, public figures, innovators, and partners through transparent action, measurable impact, and trusted community governance. Worth keeping this framing visible to anyone (designer, engineer, new hire) joining the build later, since it's the test for whether a new feature request belongs on the platform at all.

---

## 29. Founder Decision Register

Per the addendum's instruction, this is the permanent schema for logging major architectural decisions so future changes reference a Decision ID instead of re-litigating settled questions. Three entries below capture the reversals and risk nuances flagged while integrating this addendum — logged rather than silently overwritten, so there's a record either way.

**WEI-DEC-0001**
- Title: Registration credential — email vs. no-email
- Status: Approved (per Founder Design Addendum)
- Founder Decision: Registration uses email + password + PIN, not the username/passkey/no-email model.
- Background: A no-email, no-phone sign-up system was designed in this same process one step earlier, specifically to reduce third-party reliance.
- Problem Solved: Standard, familiar registration flow; email serves as login identifier without requiring email verification.
- Alternatives Considered: Username + PIN + passkey + self-custodied recovery code (see prior version of §19).
- Reason Alternatives Rejected: Not stated in the addendum — flagged for founder confirmation rather than assumed.
- Future Review Criteria: Revisit if account-recovery support volume becomes a problem, or if reducing third-party auth surface becomes a priority again.

**WEI-DEC-0002**
- Title: Video hosting scope
- Status: Approved, narrow interpretation (per integration in §23) — confirmation requested
- Founder Decision: Impact Media Centre and Partner Pages host video content.
- Background: Earlier decision was no in-app video hosting anywhere, minimal photos, external links only (§5).
- Problem Solved: Gives verified organizations a proper home for CSR/documentary content.
- Alternatives Considered: Keeping all video external (YouTube/Vimeo links from Organization/Partner profiles).
- Reason Alternatives Rejected: Not stated — this integration assumes the exception is scoped to verified organizations only, individual profiles unaffected. Worth confirming.
- Affected Modules: §5 (Universal Profile Shell), §23 (Impact Media Centre)
- Future Review Criteria: Revisit if video storage/bandwidth costs or moderation load become significant.

**WEI-DEC-0003**
- Title: Opportunity Hub selection methods, specifically Random Draw
- Status: Approved with a guardrail flagged for legal review
- Founder Decision: Opportunity Hub supports four selection methods including Random Draw; no entry fees; eligibility from community participation including Pool participation.
- Background: An earlier version of this mechanic (cash payout, chance-based, cooldown-based "anti-flight" rule) was assessed as resembling a lottery under Nigerian law and structurally similar to Ponzi-pattern schemes (MMM Nigeria and its copycats). The current design (no entry fee, application-based, item — not cash — as prize) is substantially safer.
- Problem Solved: Fair, transparent distribution of donated/partner-provided opportunities without payment-for-chance dynamics.
- Reason for Guardrail: If Pool participation becomes a dominant eligibility factor for Random Draw specifically, it risks recreating a "pay more, better odds" dynamic in substance. Recommend a non-monetary eligibility path always exists, and recommend this specific mechanic be included in the payments/regulatory legal review already planned (§18).
- Affected Modules: §17 (Co-op Pools — Auctions subsection now superseded here), §26 (Opportunity Hub)
- Dependencies: Legal sign-off recommended before launch.
