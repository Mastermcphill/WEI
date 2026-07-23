// Same shape as apps/web/lib/api.ts and apps/admin/lib/api.ts — one conceptual client, three
// separate implementations, since each app talks to a different subset of the API and RN's
// fetch/env-var conventions differ slightly from Next.js's (EXPO_PUBLIC_ prefix instead of
// NEXT_PUBLIC_, read via app.config/.env at build time by Expo's bundler).
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/v1';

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

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? `Request to ${path} failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Public reads ──────────────────────────────────────────────────────────

export interface TrustLedgerSnapshot {
  totalMembers: number;
  activeSeekersCount: number;
  verifiedNgoCount: number;
  impactFundBalance: string;
}

export function getTrustLedger() {
  return apiFetch<TrustLedgerSnapshot | null>('/trust-ledger/latest');
}

export interface CaseSummary {
  id: string;
  status: string;
  verificationTier: string;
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

export function listCasesByLane(lane: string) {
  return apiFetch<CaseSummary[]>(`/cases/lane/${lane}`);
}

export interface CaseDetail extends CaseSummary {
  storyAboutMe: string | null;
  updates: Array<{ id: string; text: string; photoUrl: string | null; postedAt: string }>;
}

export function getCase(caseId: string) {
  return apiFetch<CaseDetail>(`/cases/${caseId}`);
}

// ── Auth ──────────────────────────────────────────────────────────────────

export interface AuthResult {
  accessToken: string;
  accountId: string;
}

export function register(input: {
  email: string;
  password: string;
  displayName: string;
  accountType: string;
  generalLocation?: string;
}) {
  return apiFetch<AuthResult>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
}

export function login(input: { email: string; password: string }) {
  return apiFetch<AuthResult>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
}

export function setPin(token: string, pin: string) {
  return apiFetch<void>('/auth/pin', { method: 'POST', body: JSON.stringify({ pin }), token });
}

// ── Contributions ─────────────────────────────────────────────────────────

export function initializeContribution(caseId: string, input: { amount: number; email: string }, token: string, pin: string) {
  return apiFetch<{ checkoutUrl: string; reference: string }>(`/cases/${caseId}/contributions/initialize`, {
    method: 'POST',
    body: JSON.stringify(input),
    token,
    pin,
  });
}

// ── Notifications ─────────────────────────────────────────────────────────
// In-app only — no push/email/SMS delivery yet (Vol.3 §8 backlog), so this is polled, not
// pushed. Never render the unread count in an alarm color (Vol.4 §2) — neutral accent only.

export interface Notification {
  id: string;
  type: string;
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
  return apiFetch<Record<string, boolean>>('/notifications/preferences', { token });
}

export function setNotificationPreference(type: string, enabled: boolean, token: string) {
  return apiFetch<void>('/notifications/preferences', { method: 'PUT', body: JSON.stringify({ type, enabled }), token });
}

// ── Leaderboards ──────────────────────────────────────────────────────────
// Periodic snapshots (computed by an admin trigger, not real-time). Anonymous donations never
// count; Circle totals include all members' giving regardless of individual visibility choice.

export interface LeaderboardEntry {
  id: string;
  rank: number;
  totalAmount: string;
  displayAmount: boolean;
  account: { id: string; displayName: string; photoUrl: string | null } | null;
  circle: { id: string; name: string } | null;
}

export function getCategoryLeaderboard(lane: string) {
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
    laneName: string;
    verificationTier: string;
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

// ── Circles ───────────────────────────────────────────────────────────────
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
