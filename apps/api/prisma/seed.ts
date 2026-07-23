import { PrismaClient, LaneName, DecisionStatus, DecisionTier } from '@prisma/client';

const prisma = new PrismaClient();

// Seeds all ten FundingLanes from Volume 1 §6/§17 with is_released = false, per Volume 0's
// "design whole, release lanes progressively" — Phase 1 (Medical + Education) is turned on
// explicitly below per Volume 5 §4; every other lane starts dark.
async function seedFundingLanes() {
  const lanes: LaneName[] = [
    'medical',
    'education',
    'housing',
    'food',
    'business',
    'agriculture',
    'emergency',
    'innovation',
    'everyday',
    'community',
  ];

  for (const name of lanes) {
    await prisma.fundingLane.upsert({
      where: { name },
      update: {},
      create: {
        name,
        isReleased: name === 'medical' || name === 'education', // Phase 1, Volume 5 §4
      },
    });
  }

  console.log('Seeded funding lanes (Phase 1: medical, education released; rest dark).');
}

// Seeds the Decision Register (Volume 2 Part F) with the five entries logged so far. Text here
// must match Volume 2 Part F verbatim — this is a mirror of that document, not a paraphrase; if
// they ever drift, the volume document wins (WEI_FOUNDATION is the source of truth) and this
// seed should be corrected to match, not the other way around.
async function seedDecisionRegister() {
  const decisions = [
    {
      id: 'WEI-DEC-0001',
      title: 'Registration credential — email vs. no-email',
      status: DecisionStatus.approved,
      tier: DecisionTier.tier_1_founder,
      decision: 'Registration uses email + password + PIN, not a username/passkey/no-email model.',
      background:
        'A no-email, no-phone sign-up system was designed one step earlier in this process, specifically to reduce third-party reliance.',
      problemSolved: 'Standard, familiar registration flow; email serves as login identifier without requiring email verification.',
      alternativesConsidered: 'Username + PIN + passkey + self-custodied recovery code.',
      reasonAlternativesRejected:
        "The original design's goal (reduce reliance on third parties) is already achieved by excluding Google/Apple/Facebook login — dropping email too was unnecessary friction for the UX cost it added, particularly given the higher account-recovery support burden a passkey-only model would create.",
      affectedModules: ['Volume 1.2 §1 (Sign-Up/Sign-In)', 'Volume 3 (Auth)'],
      futureReviewCriteria:
        'Revisit if account-recovery support volume becomes a problem, or if reducing third-party auth surface becomes a priority again.',
    },
    {
      id: 'WEI-DEC-0002',
      title: 'Video hosting scope',
      status: DecisionStatus.approved,
      tier: DecisionTier.tier_2_ethics_review,
      decision:
        'Impact Media Centre and Partner Pages host video content — narrowly scoped to verified Organization / Institution / Government / Public Figure accounts only. Individual Need-Help and Innovation profiles stay photo-plus-external-link, unchanged.',
      background: 'An earlier decision was no in-app video hosting anywhere, minimal photos, external links only.',
      problemSolved:
        'Gives verified organizations a proper home for CSR/documentary content without reopening video-hosting cost (storage, bandwidth, moderation) for the entire user base.',
      alternativesConsidered: 'Keeping all video external (YouTube/Vimeo links from Organization/Partner profiles).',
      reasonAlternativesRejected:
        "External-only linking under-serves the Impact Media Centre's curatorial goal — WEI wants a controlled, admin-reviewed, on-platform destination for CSR storytelling specifically because that curatorial control is the differentiator.",
      affectedModules: ['Volume 1.1 §5 (Universal Profile Shell, unaffected)', 'Volume 1.2 §5 (Impact Media Centre)'],
      futureReviewCriteria:
        'Revisit if video storage/bandwidth costs or moderation load become significant, or if there is pressure to widen scope beyond verified organizations.',
    },
    {
      id: 'WEI-DEC-0003',
      title: 'Opportunity Hub selection methods, specifically Random Draw',
      status: DecisionStatus.approved_with_guardrail,
      tier: DecisionTier.tier_2_ethics_review,
      decision:
        'Opportunity Hub supports four selection methods (Community Choice, Partner Choice, Hybrid, Random Draw); no entry fees; eligibility from community participation including Co-op Pool participation. Guardrail (required): a genuine non-monetary eligibility path must always be sufficient on its own for Random Draw eligibility — Co-op Pool participation may never become the dominant or required factor for that specific selection method.',
      background:
        'An earlier version of this mechanic (cash payout, chance-based, cooldown-based "anti-flight" rule) was assessed as resembling a lottery under Nigerian law and structurally similar to Ponzi-pattern schemes. The current design (no entry fee, application-based, item — not cash — as prize) is substantially safer.',
      problemSolved: 'Fair, transparent distribution of donated/partner-provided opportunities without payment-for-chance dynamics.',
      reasonAlternativesRejected:
        'If Pool participation became a dominant eligibility factor for Random Draw specifically, it would risk recreating a "pay more, better odds" dynamic in substance even without a literal entry fee — the guardrail is what makes this clear Article IX compliance rather than a case-by-case judgment call.',
      affectedModules: ['Volume 1.1 §17 (Auctions, superseded)', 'Volume 1.2 §8 (Opportunity Hub)'],
      futureReviewCriteria:
        'Revisit if legal review requires a stricter mechanism, or if usage data shows the non-monetary path is not genuinely accessible in practice.',
    },
    {
      id: 'WEI-DEC-0004',
      title: 'Adoption of Constitutional Articles VIII and IX',
      status: DecisionStatus.approved,
      tier: DecisionTier.tier_1_founder,
      decision:
        'Articles VIII ("no one is made discoverable without cause") and IX ("chance is never funded by contribution") are adopted as full constitutional Articles, not ordinary platform rules.',
      background:
        'Both were already load-bearing hard rules elsewhere in the build — Earned Visibility (Volume 0 §7) and the Opportunity Hub eligibility guardrail (WEI-DEC-0003) — proposed for promotion to constitutional status because a rule this important should not be quietly redesignable by an ordinary feature spec.',
      problemSolved:
        "Closes the gap where WEI's two most safety-critical hard rules sat one tier below the Constitution that's supposed to protect exactly this kind of rule.",
      alternativesConsidered: 'Keep both as ordinary Volume 1/Governance rules, amendable by a standard Decision Register entry.',
      reasonAlternativesRejected:
        'Both rules are precisely the kind that erode through a hundred small "just this once" feature decisions if not structurally protected.',
      affectedModules: ['Volume 0 §5', '§7', '§12'],
      futureReviewCriteria: 'None expected — constitutional-tier by design, amendable only per Volume 0 §5a.',
    },
    {
      id: 'WEI-DEC-0005',
      title: 'PIN step-up authentication — build now',
      status: DecisionStatus.approved,
      tier: DecisionTier.tier_1_founder,
      decision: 'Build the PIN-gated step-up-authentication layer in apps/api now, rather than deferring to a later pass.',
      background:
        'WEI-DEC-0001 already establishes PIN as part of the registration/auth model; the backend auth system (session-revocation JWT) was already built in a prior session without it.',
      problemSolved: 'Closes the gap between the approved auth spec and the actual running code before more features are built on top of an incomplete auth layer.',
      affectedModules: ['Volume 3 (Technical Architecture — Auth)', 'apps/api/src/modules/auth'],
      futureReviewCriteria:
        'Revisit the list of PIN-gated actions as new sensitive endpoints (password change, profile edit, account deletion, recovery settings) are built.',
    },
    {
      id: 'WEI-DEC-0006',
      title: 'Brand palette, typeface, and icon system — locked from founder-provided brief',
      status: DecisionStatus.approved,
      tier: DecisionTier.tier_1_founder,
      decision:
        "WEI's visual identity is the founder-provided \"hands lifting Nigeria\" brand brief and icon system. Locked: WEI Green #1D7A46 / Green Dark #123D24 (primary accent), Sunrise Gold #F0A93B (sparing secondary — CTAs and positive Trust Ledger figures only), Cream #FBF8F2 / Ink #16241C (light-theme neutrals). Typefaces: Sora (display), Inter (body). Icon system: a single \"two hands lifting a sun\" mark carried through the app icon and category glyphs.",
      background:
        'Volume 4 §9 v1.0 explicitly left the palette/typeface as a placeholder pending a real founder proposal. A concrete brand brief and working SVG icon-system spec arrived this session.',
      problemSolved: "Closes Volume 4's last open founder-decision gap and gives packages/ui a real, shared source of truth instead of a placeholder color.",
      alternativesConsidered:
        'Keep the placeholder deep-teal palette pending a separate 2-3-candidate review pass; adopt the brief\'s photorealistic hero image as in-app UI rather than confining it to marketing surfaces.',
      reasonAlternativesRejected:
        "The founder brief IS the candidate proposal — a separate review pass would be process for its own sake. The photorealistic hero/ethnic-name-labeled illustration is explicitly scoped by the brief to marketing surfaces only; reusing it as in-app UI would violate Volume 4's detail-at-small-sizes principle, and the ethnic-name labeling specifically conflicts with Article VIII's unity-not-exclusion spirit.",
      affectedModules: ['Volume 4 §9-10', 'packages/ui/src/tokens.ts', 'packages/ui/src/Logomark.tsx', 'packages/ui/src/CategoryIcon.tsx', 'apps/web'],
      futureReviewCriteria:
        'Revisit if a professional design pass materially changes any locked hex value, or when the remaining five category icons are designed.',
    },
  ];

  for (const d of decisions) {
    await prisma.founderDecision.upsert({
      where: { id: d.id },
      update: {},
      create: d,
    });
  }

  console.log(`Seeded ${decisions.length} Decision Register entries.`);
}

async function main() {
  await seedFundingLanes();
  await seedDecisionRegister();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
