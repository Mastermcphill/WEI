// Adapted near-verbatim from a prior project's session-revocation.ts (same author) — pure
// functions, no domain coupling in the original beyond "user"/"session" naming, so this ports
// directly with `user` renamed to `account`. Kept as pure functions (not methods) so they're
// trivially unit-testable without a DB.

export type SessionRevocationReason =
  | 'missing_refresh_session'
  | 'wrong_account'
  | 'refresh_session_revoked'
  | 'refresh_session_rotated'
  | 'refresh_session_expired';

export interface RefreshSessionRevocationView {
  accountId: string;
  expiresAt: Date;
  revokedAt?: Date | null;
  rotatedTo?: string | null;
}

export function refreshSessionRevocationReason(
  session: RefreshSessionRevocationView | null | undefined,
  expectedAccountId?: string,
  now = new Date(),
): SessionRevocationReason | null {
  if (!session) return 'missing_refresh_session';
  if (expectedAccountId && session.accountId !== expectedAccountId) return 'wrong_account';
  if (session.revokedAt) return 'refresh_session_revoked';
  if (session.rotatedTo) return 'refresh_session_rotated';
  if (session.expiresAt.getTime() < now.getTime()) return 'refresh_session_expired';
  return null;
}

export function isRefreshSessionActiveForAccount(
  session: RefreshSessionRevocationView | null | undefined,
  expectedAccountId: string,
  now = new Date(),
): session is RefreshSessionRevocationView {
  return refreshSessionRevocationReason(session, expectedAccountId, now) === null;
}
