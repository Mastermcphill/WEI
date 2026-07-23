// Mirrors prisma schema `AccountType` / `IdentityVerificationStatus` exactly
// (apps/api/prisma/schema.prisma). Keep these two definitions in sync by hand — Prisma enums
// aren't importable from a non-generated package, so this is the single TS source of truth for
// every client (web/mobile/admin) that isn't the API itself.

export const ACCOUNT_TYPES = [
  'individual',
  'ngo',
  'company',
  'government',
  'foundation',
  'university',
  'investor',
  'marketplace_partner',
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

// Organizations are public/discoverable by default (Vol.1 §3); everything else is not.
export const ALWAYS_DISCOVERABLE_ACCOUNT_TYPES: readonly AccountType[] = [
  'ngo',
  'company',
  'government',
  'foundation',
  'university',
];

export const IDENTITY_VERIFICATION_STATUSES = ['unverified', 'pending', 'verified', 'rejected'] as const;
export type IdentityVerificationStatus = (typeof IDENTITY_VERIFICATION_STATUSES)[number];

export const REPUTATION_BANDS = ['new', 'building', 'trusted', 'exemplary'] as const;
export type ReputationBand = (typeof REPUTATION_BANDS)[number];
