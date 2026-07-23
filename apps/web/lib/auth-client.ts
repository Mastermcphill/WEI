'use client';

// Minimal client-side session storage — localStorage only, no cookie/SSR session handling yet.
// This means server components can never know if a visitor is logged in (every auth-gated page
// in this app is a client component that checks this after mount) — acceptable for a first
// vertical slice, but revisit with an httpOnly cookie + server-side session check before this
// goes anywhere near production (a device-accessible localStorage token is XSS-exposed).
const TOKEN_KEY = 'wei_access_token';
const ACCOUNT_ID_KEY = 'wei_account_id';

export function saveSession(accessToken: string, accountId: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(ACCOUNT_ID_KEY, accountId);
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getAccountId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCOUNT_ID_KEY);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ACCOUNT_ID_KEY);
}
