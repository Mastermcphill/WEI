# WEI — Volume 4: UX & Design Bible

**Design System · Visual Language · Components · Motion · Accessibility · Key Flows**

- **Version:** 1.1 (§9.1–9.2 now locked per WEI-DEC-0006 — see §10; §9.3–9.4 unchanged from v1.0)
- **Inherits:** Volume 0 (Constitution §8 "what WEI must never become", §13 Design Philosophy), Volume 1 (Profile/Visibility/Dashboard spec — this volume is its visual realization), Volume 2 (Governance — bands not scores, published reasons), Volume 3 (`is_discoverable`, priority bands as data contracts this UI must honor exactly).

> The test for every screen, component, and interaction in this volume: **does this make WEI feel like an institution you'd trust with a decade of your life, or an app optimized for this quarter's engagement metric?** If it's the latter, it doesn't ship, no matter how good it looks in isolation.

---

## 1. Design principles (the seven filters)

Every design decision passes through these, in order:

1. **Calm over stimulating.** No motion, color, or copy exists to spike attention. If a pattern would work well in a social feed, that's a reason to be suspicious of it here, not a reason to use it.
2. **Clarity over cleverness.** A first-time user in a moment of stress (submitting a medical case) must never have to learn an idiom. Familiar patterns, plain language, no jargon.
3. **Specific over vague.** Numbers, not adjectives. "₦48.2m funded this month," not "Growing fast." "3,214 people currently seeking help," not "Thousands need you."
4. **Dignity over pity.** No screen should make a help-seeker perform suffering to be believed. Structured, forward-looking prompts (Vol.1 §6) over open essay fields; no "before" photo requirements; the "After" story field is a first-class citizen, not an afterthought.
5. **Bands over numbers, reasons over rankings.** Wherever Volume 2 defines a band (priority, reputation), the UI shows the band and its published reason — never the underlying score. This is a hard constraint inherited from the data contract in Volume 3, not a style choice.
6. **Task-completion over session length.** Success is measured by "did the user accomplish what they came for," never "how long did they stay." No design pattern is justified by "it increases time in app."
7. **Earned visibility, made visible.** Because most users are private by default (Vol.0 §7), the UI must make that privacy *legible* — people should be able to feel and see that they are not exposed, not just be told so in a privacy policy nobody reads.

---

## 2. Visual language

### Tone
Institutional-calm, not startup-playful and not charity-somber. Think: a well-run public library or a credit union's better cousin — not a gambling app, not a hospital waiting room. Confidence without slickness.

### Color
- **Neutral base** (near-white / near-black surfaces, generous whitespace) carries almost the entire interface.
- **One trust-accent color** used sparingly and consistently for: primary actions, verified badges, progress fills. It should read as "verified/confirmed," not "sale/urgent."
- **A separate, deliberately different urgency color** reserved *only* for the Emergency Lane's urgency flag (Vol.1 §6) — used nowhere else, so it never gets diluted into generic red-badge noise.
- No gradients-as-decoration, no neon, no "engagement" colors (the reds/oranges of notification badges designed to spike anxiety). Notification counts, where they exist, use the neutral trust-accent, not alarm colors.
- Full light/dark support from day one — a platform meant to be used for a decade doesn't get to look unfinished in dark mode.

### Typography
- One typeface family, two weights doing almost all the work (regular, semibold). Headlines are confident but never shouty — no all-caps as a primary pattern.
- Numbers (amounts, counters, progress) get a tabular/monospaced numeral treatment wherever they update live (Trust Ledger, progress bars) so digits don't jitter the layout as they change — a small detail that reinforces "this is precise and real," not decorative.

### Iconography
- A single consistent icon set for category badges (🏥 Medical, 🎓 Education, etc. per Vol.1 §6) — simple, geometric, never cartoonish. Category badges must be instantly distinguishable at a glance in a scrolling list, since users browse by category constantly.
- Verification badges (*Verified / Pending Review / Institution-Confirmed*) get a distinct, consistent visual treatment (shape + label, not color alone) so they remain legible to colorblind users and never rely on "green = good, red = bad" as the only signal.

---

## 3. Core component library

Named components, each with a locked-down purpose so they can't drift into engagement-pattern territory over time.

| Component | Purpose | Hard constraints |
|---|---|---|
| **Trust Counter** | Renders any Trust Ledger metric (Vol.1 §2) | Always shows the real number, never rounds misleadingly, always shows "as of [time]" |
| **Category Badge** | Icon + label for a funding lane | Fixed icon set, never user-customizable, never sponsorable (a company cannot buy a category's icon) |
| **Verification Badge** | Status of a case/account | Three states only (Verified / Pending / Institution-Confirmed); shape-coded, not color-only |
| **Priority Band Chip** | Shows Vol.2's priority band | Text label only ("High priority"/"In review"/"Standard") — this component structurally cannot render a numeric score; the design system omits a numeric variant on purpose |
| **Progress Bar** | Case/pool funding progress | Always paired with plain-text goal/raised/remaining; never animates in a way that implies more urgency than the data supports |
| **Case Update Card** | One-line update + optional photo | No like/comment/share-count vanity metrics attached; the only actions are "acknowledge" (silent) and nothing else — this is deliberately not a social post |
| **Reputation Band Tag** | Vol.0 §11 reputation, shown as band | Same numeric-score ban as Priority Band Chip |
| **Action Row** | Support / Give to Fund / Share / Report | "Report" is always present and equally weighted visually to "Support" — never buried or de-emphasized |
| **Empty State** | Any zero-content view | Always explains *why* it's empty and what to do next; never a blank screen, never guilt-based copy ("Nobody has given yet 😢") |
| **Notification Row** | Any push/in-app notification | Must map to one of Vol.1 §16's approved mechanics only; no notification type ships without being named in that list first |

---

## 4. Motion

- Motion **clarifies state change**, never manufactures excitement. Standard: fast (150–200ms), eased, no bounce/spring effects that read as playful or slot-machine-like.
- **Explicitly banned:** pull-to-refresh with a reward-anticipation animation, confetti/celebration overlays on funding milestones (a plain, calm confirmation is used instead — Vol.1 §16's "milestone celebrations" are delivered as clear copy and a filled progress bar, not a particle effect), infinite-scroll loading spinners that mask list length, any animation timed to a variable-reward schedule.
- **Allowed and encouraged:** progress bar fills animating to their new value on a Case Update, a Priority Band Chip smoothly transitioning label when it changes, skeleton loading states that are honest about layout (not skeleton screens that imply more content is coming than actually will).

---

## 5. Accessibility (non-negotiable baseline)

- WCAG 2.1 AA minimum across web and mobile — not aspirational, a launch blocker.
- Every verification/priority/reputation signal is conveyed by **shape or text label, never color alone** (already stated above, repeated here because it's an accessibility requirement, not just a design nicety).
- Full screen-reader labeling for all Trust Counters, badges, and progress bars — these carry the platform's core trust claims and must be as legible to assistive tech as to sighted users.
- Minimum touch target sizes and dynamic type support on mobile; the app must remain usable at the largest OS text-size settings without breaking layout — a real constraint given the platform explicitly serves people in medical, housing, and financial distress, a population skewing toward higher accessibility need, not lower.
- Plain-language requirement: all system copy (errors, empty states, verification statuses) written at a low reading-level by policy, independent of the user's education level — this is a dignity requirement (Vol.0 §6), not just a UX one.

---

## 6. Key screen flows (referencing Volume 1 directly)

Rather than re-specify fields (Volume 1 owns those), this section fixes the **shape of the interaction** for the highest-stakes flows.

### 6.1 Submitting a "Need Help" case
Three guided prompts (Situation / Need / After), one screen each, progress indicator showing "step 2 of 3" — never one long form. The "After" step is never skippable with a placeholder; it requires real input, because Vol.1 §6 identifies it as the piece that most moves people to give and most requests skip. Submission ends in a calm confirmation state showing verification tier and expected SLA (Vol.2 Part D) in plain language ("Most Medical cases are confirmed with the hospital within 2–3 days") — never a spinner with no time expectation.

### 6.2 Browsing a category
A scoped list only (Vol.0 §7 — no global search anywhere in this flow). Filter by verification status and priority band, never by raw amount-needed-sorted-for-gaming. Each card leads with the "After" story line, not the amount, reinforcing dignity over transaction-framing.

### 6.3 Giving
Two entry points, matching Volume 2's two funding paths: "Support This Case" (direct) and "Give to the [Category] Fund" (community) are visually distinct actions, not variants of the same button — because they mean structurally different things (donor-directed vs. band-based allocation) and the UI should teach that distinction implicitly through consistent placement, not hide it.

### 6.4 Co-op Pool dashboard
Leads with turn position and paid-in percentage (Vol.1 §17) rendered as a simple, honest progress element — explicitly not styled like a lottery/raffle countdown, since the whole point of the Co-op Pool's legal and philosophical design is "you reach your guaranteed turn," not "you might win."

### 6.5 Organization / CSR profile
The one place in the product where visual richness and branding (logo prominence, partner badges) is *encouraged* — because Volume 1 §9 makes organizational visibility the point, not a risk to be minimized. This is a deliberate visual contrast to the individual profile's restraint, and that contrast should be legible: users should be able to tell, from visual language alone, "this is an organization that wants to be seen" vs. "this is a private individual."

---

## 7. Empty states & notifications (system-wide policy)

- **Empty states** never use guilt, urgency manufacturing, or FOMO copy. "No active cases in this category right now" — plain, factual, with a next action (browse another category, set an alert). Never "Don't miss out!" framing.
- **Notifications** are strictly limited to the mechanics enumerated in Volume 1 §16 (Daily Impact Snapshot, Case Update subscriptions, giving streaks, Today's Priority Case, leaderboard movement for opted-in users only, milestone celebrations, Circle activity, weekly recap, category alerts). No notification type is added without a corresponding entry in that list and a pass through the seven filters in §1 — this is how the platform avoids drifting into generic re-engagement-push territory over the years.
- Every notification is **individually toggleable** in settings, with sane defaults skewed toward fewer notifications, not more — consistent with §13's design philosophy and the "never optimize engagement through addiction" rule in Volume 0 §14.

---

## 8. Design system governance

- This document, plus a living Figma (or equivalent) component library, together constitute the design system. **The component library implements this document's constraints structurally** — e.g., the Priority Band Chip component literally has no numeric-display variant in the library, so a designer or engineer cannot accidentally introduce a raw score by picking the wrong variant. Constraints are enforced by what the toolkit makes possible, not only by written policy.
- Any new component proposal is checked against the seven filters (§1) before being added to the library, not after it ships.

---

## 9. Founder decisions (locked, v1.0)

1. **Trust-accent color:** ~~fresh choice pending candidate proposal~~ **LOCKED (WEI-DEC-0006):** WEI Green `#1D7A46` (Green Dark `#123D24` for depth/dark-mode surfaces), with Sunrise Gold `#F0A93B` as a sparing secondary accent scoped to CTAs and positive Trust Ledger figures — never a milestone/celebration color (that would violate §7's reward-anticipation ban). Full palette, including light/dark neutral scales built from Cream `#FBF8F2`/Ink `#16241C`, lives in `packages/ui/src/tokens.ts`.
2. **Typeface:** ~~fresh choice pending candidates~~ **LOCKED (WEI-DEC-0006):** Sora for display/headings, Inter for body — matches the founder-provided icon-system spec exactly.
3. **Naming:** "WEI Design System."
4. **Localization:** full multi-language at launch — English, Pidgin, Yoruba, Hausa, Igbo. This is a materially larger scope than English-only and must be reflected in §5's plain-language and accessibility requirements, and in Volume 5's launch-readiness checklist (translation/content production is now a Phase 1 dependency, not a later add-on).

## 10. Icon system (WEI-DEC-0006)

A single mark — two hands lifting a sun — carried through the app icon, every category glyph,
and status indicators. Built as SVG (`packages/ui/src/Logomark.tsx`, `CategoryIcon.tsx`) so every
size from a 32px favicon up to a launch hero is the same vector, never a scaled raster — this is
what makes the mark legible at 40×40px (§ "Logomark direction" in the brand brief): if it stops
reading as "hands + nation" at that size, it needs to simplify further, not gain detail back.

**Category icons — all designed.** All ten of Volume 3 §2's `LaneName` values now have a glyph
(Medical, Education, Housing, Food, Business, Agriculture, Emergency, Innovation, Everyday,
Community), plus Co-op Pools (a platform feature, not a lane). The five designed in this pass —
Food (a bowl with steam, the harvested/prepared side of food), Agriculture (a sprouting seedling,
the growing/production side — deliberately distinct from Food's bowl), Emergency (a pulse/EKG
line, chosen to read as "speed" rather than duplicate Medical's cross), Everyday (a plain carried
basket — deliberately the least symbolic glyph in the set, since Everyday Needs is the broadest,
least dramatic lane), and Community (three connected nodes — the one glyph that isn't a single
held object, since Community Projects are inherently collective rather than centered on one
requester) — extend the original brief's visual language (24×24 viewBox, ~1.6–1.8px stroke,
shared cupping base) rather than introducing a new style. `CategoryIcon` still throws on an
unknown key rather than silently rendering blank — now that would only ever fire if a new
`LaneName` is added to `@wei/contracts` without a matching glyph.

**The "lifting" motif as a recurring visual verb** (brand brief): the same cupping-hands base
under every category glyph is the system, not a one-off. Any future icon (new lane, new feature)
should extend this base rather than introduce an unrelated icon style.

**Deliberately not adopted as-is:** the photorealistic "hands lifting Nigeria" hero photograph
and the ethnic-name-labeled skin illustration from the original concept image. Per the brand
brief's own recommendation, the ethnic-name labeling was dropped — a fixed, painted-on list of
~30 of Nigeria's 250+ recognized ethnic groups reads as an inclusion/omission decision, which
directly conflicts with Article VIII's unity-not-exclusion spirit. The brief's suggested
alternative — letting the (currently deferred, Volume 8 §6) Geographic Impact Map carry Nigeria's
actual diversity through real per-state data instead of a fixed name list — is adopted as the
intended direction; the hands-lifting-the-nation *gesture* stays, the painted name list does not.
The hero photograph itself belongs on marketing surfaces (website hero, App Store feature
graphic, press kit) per the brief's own guidance — not in-app UI, onboarding, or anything viewed
small or often, which is what the SVG logomark/icon system is for instead.
