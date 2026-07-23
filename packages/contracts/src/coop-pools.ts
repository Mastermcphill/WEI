// Mirrors prisma schema `CoopMembershipStatus` (apps/api/prisma/schema.prisma).

export const COOP_MEMBERSHIP_STATUSES = [
  'active',
  'eligible_for_item',
  'received',
  'dropped',
  'standby',
] as const;
export type CoopMembershipStatus = (typeof COOP_MEMBERSHIP_STATUSES)[number];

// Minimum-paid-in threshold band (Vol.1 §17 founder-facing range; exact per-tier figure is
// configured server-side, this is just the documented band clients can display).
export const COOP_THRESHOLD_MIN_PCT = 60;
export const COOP_THRESHOLD_MAX_PCT = 70;
