// WEI design tokens — Volume 4 (UX & Design Bible) §9. LOCKED as of Decision Register
// WEI-DEC-0006: the founder's "hands lifting Nigeria" brand brief and icon system are the real
// WEI visual identity — this file replaces the earlier placeholder teal candidate. Values below
// are ported directly from the founder-provided icon-system spec (WEI-icon-system.html), not
// invented here.
//
// Structural rule carried from Volume 4 §1/§7: NO token here may express "reward anticipation" —
// no bounce/elastic easing, no gold/celebratory gradients reserved for milestones only. `gold`
// below is explicitly scoped to CTAs and Trust Ledger positive figures (per the brand brief) —
// not a "you won!" color; Co-op Pools has no winners (Vol.1 §17) and this palette must not imply
// otherwise.

export const brand = {
  accent: {
    default: '#1D7A46', // WEI Green
    dark: '#123D24', // Green Dark
    light: '#2E9E63',
  },
  // Sunrise gold — used sparingly for CTAs and positive Trust Ledger figures (brand brief §"Refined
  // system"). Never used for milestone/celebration UI (Volume 4 §7 bans reward-anticipation
  // patterns) — milestone_celebration notifications and priority bands use `semantic`, not this.
  gold: '#F0A93B',
} as const;

export const themes = {
  light: {
    bg: { 0: '#FBF8F2', 1: '#F5F1E8', 2: '#EDE7D8', 3: '#E4DFD3' }, // Cream family
    text: { primary: '#16241C', secondary: '#3F4F44', muted: '#6B7D70', faint: '#9AA89D' }, // Ink family
    border: '#E4DFD3',
    divider: 'rgba(22, 36, 28, 0.06)',
  },
  dark: {
    bg: { 0: '#0D1712', 1: '#123D24', 2: '#1A4A2E', 3: '#245939' }, // Green Dark family
    text: { primary: '#FBF8F2', secondary: '#D8E3DB', muted: '#9AB1A2', faint: '#5C7267' },
    border: 'rgba(251, 248, 242, 0.12)',
    divider: 'rgba(251, 248, 242, 0.06)',
  },
} as const;
export type ThemeName = keyof typeof themes;

// Semantic colors — deliberately ordinary (no gamified gold/purple reserved for "wins"), since
// Co-op Pools has no winners (Vol.1 §17: "nobody wins ... they reach their turn").
export const semantic = {
  success: '#1D7A46', // aligned with brand accent — WEI Green doubles as the success color
  info: '#2f7ed8',
  warning: '#c9791f',
  danger: '#c4432f',
} as const;

// Priority band colors — exactly three, matching the three published bands (Volume 2 Part B).
// There is deliberately no fourth "numeric score" variant anywhere in this file.
export const priorityBand = {
  standard: { bg: semantic.info + '1a', text: semantic.info },
  in_review: { bg: semantic.warning + '1a', text: semantic.warning },
  high: { bg: semantic.danger + '1a', text: semantic.danger },
} as const;

export const typography = {
  families: {
    // Locked (WEI-DEC-0006): Sora for display/headings (geometric, confident at large sizes),
    // Inter for body (the warmer-humanist/neutral workhorse) — matches the founder-provided
    // icon-system spec's font pairing exactly.
    display: 'Sora, ui-sans-serif, system-ui',
    body: 'Inter, ui-sans-serif, system-ui',
  },
  scale: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '22px',
    '2xl': '28px',
    '3xl': '36px',
  },
} as const;

export const spacing = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '24px',
  6: '32px',
  7: '48px',
  8: '64px',
} as const;

export const radii = {
  sm: '6px',
  md: '10px',
  lg: '16px',
  pill: '999px',
} as const;

// Motion durations — a fixed, small, named set (Volume 4 §7 "calm, non-addictive"). Structurally
// there is no "spring"/"bounce"/"elastic" entry here — that omission IS the enforcement
// mechanism, the same way HAILO_CORE's token classes worked: if the easing you want isn't in
// this object, it isn't an allowed WEI motion.
export const motion = {
  duration: {
    instant: 0,
    fast: 120,
    base: 200,
    slow: 320,
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    decelerate: 'cubic-bezier(0, 0, 0, 1)',
  },
} as const;
