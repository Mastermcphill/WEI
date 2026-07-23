'use client';

// Same localStorage-only approach as apps/web/lib/auth-client.ts, with the same known gap
// (XSS-exposed, no httpOnly cookie) — doubly worth fixing before production for an admin app
// specifically, since these sessions hold real moderation power.
const TOKEN_KEY = 'wei_admin_access_token';

export function saveToken(accessToken: string) {
  localStorage.setItem(TOKEN_KEY, accessToken);
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
