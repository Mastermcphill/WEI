// Internal/admin roles (Volume 3 §10 founder decision: single admin role at launch). Modeled as
// an extensible list — not a single hardcoded literal — because Volume 3 §10 explicitly says to
// revisit this "before Phase 2 if the team expands"; adding a role later should mean adding one
// entry here, not reworking every guard that checks a role string.
export const ADMIN_ROLES = ['founder_admin'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

// Roles that must complete MFA before any admin action — pattern borrowed from a prior project's
// admin auth design. At single-role launch this is just the one role, but the constant exists so
// turning MFA on for a newly added role (verification reviewer, fraud reviewer, etc.) is a
// one-line change, not a new code path.
export const MFA_REQUIRED_ROLES: readonly AdminRole[] = ['founder_admin'];
