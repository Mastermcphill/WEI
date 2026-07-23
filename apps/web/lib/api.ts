import type { AccountType, LaneName, VerificationTier, NotificationType } from '@wei/contracts';

// Single fetch wrapper — every API call in the web app goes through this, so there is one place
// that knows the base URL, sets JSON headers, and surfaces API error bodies consistently.
// NEXT_PUBLIC_API_URL is the only env var this file reads; nothing here talks to Postgres/Redis
// directly — the web app is a thin client over apps/api, per Volume 3 §1.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function apiFetch<T>(path: string, options: RequestInit & { token?: string; pin?: string } = {}): Promise<T> {
  const { token, pin, ...init } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (pin) headers['x-wei-pin'] = pin;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: init.cache ?? 'no-store' });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? `Request to ${path} failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Public reads (no auth) ──────────────────────────────────────────────────

export interface TrustLedgerSnapshot {
  totalMembers: number;
  activeSeekersCount: number;
  verifiedNgoCount: number;
  fundedThisPeriod: string;
  casesResolvedCumulative: number;
  adRevenue: string;
  impactFundBalance: string;
  period: string;
}

export function getTrustLedger() {
  return apiFetch<TrustLedgerSnapshot | null>('/trust-ledger/latest');
}

export interface CaseSummary {
  id: string;
  status: string;
  verificationTier: VerificationTier;
  storySituation: string;
  storyNeed: string;
  storyAfter: string;
  goalAmount: string;
  raisedAmount: string;
  urgencyFlag: boolean;
  priorityBand: 'standard' | 'in_review' | 'high';
  createdAt: string;
  account: { id: string; displayName: string; photoUrl: string | null; generalLocation: string | null };
}

export function listCasesByLane(lane: LaneName) {
  return apiFetch<CaseSummary[]>(`/cases/lane/${lane}`);
}

export interface CaseDetail extends CaseSummary {
  storyAboutMe: string | null;
  updates: Array<{ id: string; text: string; photoUrl: string | null; postedAt: string }>;
}

export function getCase(caseId: string) {
  return apiFetch<CaseDetail>(`/cases/${caseId}`);
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthResult {
  accessToken: string;
  accountId: string;
}

export function register(input: {
  email: string;
  password: string;
  displayName: string;
  accountType: AccountType;
  generalLocation?: string;
  dateOfBirth?: string;
}) {
  return apiFetch<AuthResult>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
}

export function login(input: { email: string; password: string }) {
  return apiFetch<AuthResult>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
}

export function setPin(token: string, pin: string) {
  return apiFetch<void>('/auth/pin', { method: 'POST', body: JSON.stringify({ pin }), token });
}

// ── Contributions ────────────────────────────────────────────────────────────

export function initializeContribution(caseId: string, input: { amount: number; email: string }, token: string, pin: string) {
  return apiFetch<{ checkoutUrl: string; reference: string }>(`/cases/${caseId}/contributions/initialize`, {
    method: 'POST',
    body: JSON.stringify(input),
    token,
    pin,
  });
}

// ── Notifications ────────────────────────────────────────────────────────────
// In-app only — there's no push/email/SMS delivery yet (Vol.3 §8 backlog), so this is polled,
// not pushed. Never render the unread count in an alarm color (Vol.4 §2) — neutral accent only.

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export function listNotifications(token: string, unreadOnly?: boolean) {
  return apiFetch<Notification[]>(`/notifications${unreadOnly ? '?unreadOnly=true' : ''}`, { token });
}

export function markNotificationRead(id: string, token: string) {
  return apiFetch<void>(`/notifications/${id}/read`, { method: 'POST', token });
}

export function getNotificationPreferences(token: string) {
  return apiFetch<Record<NotificationType, boolean>>('/notifications/preferences', { token });
}

export function setNotificationPreference(type: NotificationType, enabled: boolean, token: string) {
  return apiFetch<void>('/notifications/preferences', { method: 'PUT', body: JSON.stringify({ type, enabled }), token });
}

// ── Leaderboards ─────────────────────────────────────────────────────────────
// Periodic snapshots (computed by an admin trigger, not real-time) — see apps/admin's
// leaderboards page for the compute side, which is staff-only and not ported here. Anonymous
// donations never count; Circle totals include all members' giving regardless of individual
// visibility choice. displayAmount is snapshotted at compute time, so it may lag a later
// preference change.

export interface LeaderboardEntry {
  id: string;
  rank: number;
  totalAmount: string;
  displayAmount: boolean;
  account: { id: string; displayName: string; photoUrl: string | null } | null;
  circle: { id: string; name: string } | null;
}

export function getCategoryLeaderboard(lane: LaneName) {
  return apiFetch<LeaderboardEntry[]>(`/leaderboards/category/${lane}`);
}

export function getRecognitionWall() {
  return apiFetch<LeaderboardEntry[]>('/leaderboards/recognition-wall');
}

export function getCircleLeaderboard() {
  return apiFetch<LeaderboardEntry[]>('/leaderboards/circles');
}

export function setLeaderboardOptIn(optIn: boolean, token: string) {
  return apiFetch<void>('/leaderboards/opt-in', { method: 'PUT', body: JSON.stringify({ optIn }), token });
}

export function submitCase(
  input: {
    laneName: LaneName;
    verificationTier: VerificationTier;
    storySituation: string;
    storyNeed: string;
    storyAfter: string;
    storyAboutMe?: string;
    goalAmount: number;
  },
  token: string,
  pin: string,
) {
  return apiFetch<CaseDetail>('/cases', { method: 'POST', body: JSON.stringify(input), token, pin });
}

// ── Circles ──────────────────────────────────────────────────────────────────
// A Circle is a leaderboard affinity group (church/alumni/company giving as a unit, Vol.1 §10) —
// not a fund pool. Joining/leaving/creating never moves money, so none of these are PIN-gated.

export interface Circle {
  id: string;
  name: string;
  ownerAccountId: string;
  createdAt: string;
}

export interface CircleMember {
  account: { id: string; displayName: string; photoUrl: string | null };
}

export interface CircleDetail extends Circle {
  memberships: CircleMember[];
}

export function listMyCircles(token: string) {
  return apiFetch<Circle[]>('/circles/mine', { token });
}

export function getCircle(circleId: string, token: string) {
  return apiFetch<CircleDetail>(`/circles/${circleId}`, { token });
}

export function createCircle(name: string, token: string) {
  return apiFetch<Circle>('/circles', { method: 'POST', body: JSON.stringify({ name }), token });
}

export function joinCircle(circleId: string, token: string) {
  return apiFetch<CircleMember>(`/circles/${circleId}/join`, { method: 'POST', token });
}

export function leaveCircle(circleId: string, token: string) {
  return apiFetch<void>(`/circles/${circleId}/leave`, { method: 'DELETE', token });
}
