// Single fetch wrapper — mirrors apps/web/lib/api.ts's shape exactly (same API, same
// conventions) but only wraps the admin-gated + a few supporting endpoints this app needs.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function apiFetch<T>(path: string, options: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, ...init } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: 'no-store' });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? `Request to ${path} failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthResult {
  accessToken: string;
  accountId: string;
}

export function login(input: { email: string; password: string }) {
  return apiFetch<AuthResult>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
}

// Admin access isn't a separate login — it's the same email+password account with
// Credential.adminRole set (AdminGuard, apps/api). The only way to confirm that from the client
// is to try an admin-gated call and see if it 403s; there is no "am I admin" endpoint, so this
// reuses the cheapest admin-gated read (the Risk Engine's open-flags list, always safe to call).
export async function verifyAdminAccess(token: string): Promise<boolean> {
  try {
    await apiFetch('/risk-engine/flags', { token });
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) return false;
    throw err;
  }
}

// ── Verification queue (Volume 1.1 §11) ──────────────────────────────────────

export interface AdminCase {
  id: string;
  status: string;
  verificationTier: string;
  lane: { name: string };
  storySituation: string;
  storyNeed: string;
  goalAmount: string;
  raisedAmount: string;
  urgencyFlag: boolean;
  priorityBand: string;
  createdAt: string;
  account: { id: string; displayName: string; photoUrl: string | null; generalLocation: string | null };
}

export function listCasesForReview(token: string, status = 'pending_verification') {
  return apiFetch<AdminCase[]>(`/cases/admin?status=${status}`, { token });
}

export function decideVerification(
  token: string,
  caseId: string,
  input: { tier: string; decision: 'approved' | 'rejected' | 'needs_more_info'; reasoning: string; conflictOfInterestCheckPassed: boolean },
) {
  return apiFetch(`/verification/cases/${caseId}/decide`, { method: 'POST', body: JSON.stringify(input), token });
}

// ── Fraud reports (Volume 2 Part C) ──────────────────────────────────────────

export interface FraudReport {
  id: string;
  caseId: string;
  reason: string;
  status: string;
  reviewerId: string | null;
  createdAt: string;
  case: { id: string; storySituation: string; account: { id: string; displayName: string } };
}

export function listFraudReports(token: string, status?: string) {
  return apiFetch<FraudReport[]>(`/verification/fraud-reports${status ? `?status=${status}` : ''}`, { token });
}

export function reviewFraudReport(token: string, id: string, input: { decision: 'confirmed' | 'dismissed'; reasoning: string }) {
  return apiFetch(`/verification/fraud-reports/${id}/review`, { method: 'POST', body: JSON.stringify(input), token });
}

export function decideAppeal(token: string, id: string, input: { outcome: 'upheld' | 'overturned' }) {
  return apiFetch(`/verification/fraud-reports/${id}/appeal`, { method: 'POST', body: JSON.stringify(input), token });
}

// ── Risk Engine (Volume 1.2 §2) ───────────────────────────────────────────────

export interface RiskFlag {
  id: string;
  type: string;
  severity: string;
  relatedAccountIds: string[];
  details: Record<string, unknown>;
  status: string;
  firstResponseDueAt: string | null;
  resolutionDueAt: string | null;
  createdAt: string;
}

export function listRiskFlags(token: string, status?: string) {
  return apiFetch<RiskFlag[]>(`/risk-engine/flags${status ? `?status=${status}` : ''}`, { token });
}

export function runRiskSweep(token: string) {
  return apiFetch<{ created: number; skippedExisting: number }>('/risk-engine/sweep', { method: 'POST', token });
}

export function resolveRiskFlag(token: string, id: string, input: { outcome: 'confirmed' | 'dismissed'; notes: string }) {
  return apiFetch(`/risk-engine/flags/${id}/resolve`, { method: 'POST', body: JSON.stringify(input), token });
}

// ── Leaderboards (Volume 1.1 §10) ────────────────────────────────────────────

export function computeCategoryLeaderboard(token: string, lane: string) {
  return apiFetch(`/leaderboards/category/${lane}/compute`, { method: 'POST', token });
}

export function computeRecognitionWall(token: string) {
  return apiFetch('/leaderboards/recognition-wall/compute', { method: 'POST', token });
}

export function computeCircleLeaderboard(token: string) {
  return apiFetch('/leaderboards/circles/compute', { method: 'POST', token });
}

// ── Co-op Pools oversight (Volume 1.1 §11) ───────────────────────────────────
// Co-op Pools is a Phase 4 lane (Volume 5 §4) not yet released to end users — this exposes ADMIN
// tooling ahead of that public release, so pools can be formed/managed before the lane goes live.

export interface CoopPoolMember {
  id: string;
  accountId: string;
  turnPosition: number;
  paidInAmount: string;
  paidInPct: string;
  status: string;
  account: { id: string; displayName: string };
}

export interface CoopPoolSummary {
  id: string;
  category: string;
  priceTier: string;
  targetCycleLength: number;
  createdAt: string;
  _count: { memberships: number };
}

export interface CoopPoolDetail extends Omit<CoopPoolSummary, '_count'> {
  memberships: CoopPoolMember[];
}

export function listCoopPools(token: string) {
  return apiFetch<CoopPoolSummary[]>('/admin/coop-pools', { token });
}

export function getCoopPool(token: string, poolId: string) {
  return apiFetch<CoopPoolDetail>(`/admin/coop-pools/${poolId}`, { token });
}

export function formCoopPool(
  token: string,
  input: { category: string; priceTier: string; targetCycleLength: number; memberAccountIds: string[] },
) {
  return apiFetch<CoopPoolDetail>('/admin/coop-pools', { method: 'POST', body: JSON.stringify(input), token });
}

export function transitionCoopMembership(token: string, membershipId: string, input: { to: string; reason: string }) {
  return apiFetch(`/admin/coop-pools/memberships/${membershipId}/transition`, {
    method: 'POST',
    body: JSON.stringify(input),
    token,
  });
}

// ── Opportunity Hub (Volume 1.2 §8) ──────────────────────────────────────────
// WEI-DEC-0003 / Article IX: "Applications. Never bidding." Random Draw winners are chosen by a
// server-side CSPRNG, never hand-picked — this admin UI can only trigger the draw, not choose.

export interface OpportunityApplication {
  id: string;
  status: string;
  hasNonMonetaryEligibilityPath: boolean;
  nonMonetaryEligibilityReasons: string[];
  submittedAt: string;
  decidedAt: string | null;
  account: { id: string; displayName: string };
}

export interface OpportunityCampaignSummary {
  id: string;
  category: string;
  title: string;
  description: string;
  selectionMethod: string;
  status: string;
  slotsAvailable: number;
  createdAt: string;
  _count: { applications: number };
}

export interface OpportunityCampaignDetail extends Omit<OpportunityCampaignSummary, '_count'> {
  applications: OpportunityApplication[];
}

export function listOpportunityCampaigns(token: string, status?: string) {
  return apiFetch<OpportunityCampaignSummary[]>(`/opportunity-hub/campaigns${status ? `?status=${status}` : ''}`, { token });
}

export function getOpportunityCampaign(token: string, campaignId: string) {
  return apiFetch<OpportunityCampaignDetail>(`/opportunity-hub/campaigns/${campaignId}`, { token });
}

export function openOpportunityCampaign(token: string, campaignId: string) {
  return apiFetch(`/opportunity-hub/campaigns/${campaignId}/open`, { method: 'POST', token });
}

export function runOpportunityDraw(token: string, campaignId: string) {
  return apiFetch<OpportunityApplication[]>(`/opportunity-hub/campaigns/${campaignId}/draw`, { method: 'POST', token });
}

// ── Decision Register (Volume 2 Part F) — public, no token needed ───────────

export interface FounderDecision {
  id: string;
  title: string;
  status: string;
  tier: string;
  decision: string;
  affectedModules: string[];
  createdAt: string;
}

export function listDecisions() {
  return apiFetch<FounderDecision[]>('/decision-register');
}
