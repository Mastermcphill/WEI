// Mirrors prisma schema `LaneName` / `VerificationTier` / `CaseStatus` / `PriorityBand`
// (apps/api/prisma/schema.prisma). See accounts.ts for why this duplication exists.

export const LANE_NAMES = [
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
] as const;
export type LaneName = (typeof LANE_NAMES)[number];

// Phase 1 launch set (Volume 5 §4 founder decision) — every other lane starts with
// FundingLane.isReleased = false. Kept here so admin/web/mobile clients can render an accurate
// "coming soon" state without a round trip.
export const PHASE_1_LANES: readonly LaneName[] = ['medical', 'education'];

export const VERIFICATION_TIERS = ['T1_institution', 'T2_internal', 'T3_community', 'T4_innovation'] as const;
export type VerificationTier = (typeof VERIFICATION_TIERS)[number];

export const CASE_STATUSES = [
  'draft',
  'pending_verification',
  'verified',
  'funding_open',
  'funded',
  'closed',
  'expired',
  'withdrawn',
  'fraud_flagged',
] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

// Published as a band, never a raw score (Volume 2 Part B, locked v1.0) — no client should ever
// render anything but one of these three strings for a case's priority.
export const PRIORITY_BANDS = ['standard', 'in_review', 'high'] as const;
export type PriorityBand = (typeof PRIORITY_BANDS)[number];

export const PRIORITY_BAND_LABELS: Record<PriorityBand, string> = {
  standard: 'Standard',
  in_review: 'In review',
  high: 'High priority',
};
