# GLOBAL — Profile, Visibility & Dashboard Specification (v1)

*Working title "GLOBAL" used for reference only. This spec covers the full feature set as requested — no phased cuts — with one build-sequencing note at the end.*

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
