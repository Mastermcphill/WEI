'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, clearToken } from './auth-client';
import { ApiError } from './api';

// Every admin page calls this once. Redirects to /login if there's no token at all; a 403 from
// an actual API call (meaning the account is real but Credential.adminRole isn't set) is handled
// separately by each page's own error state, since that's a "wrong account" message, not a
// "log in first" one — different UX, so not collapsed into this hook.
export function useRequireAuth(): string | null {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.push('/login');
      return;
    }
    setToken(t);
  }, [router]);

  return token;
}

export function handleAdminApiError(err: unknown, router: ReturnType<typeof useRouter>): string {
  if (err instanceof ApiError && err.status === 403) {
    clearToken();
    router.push('/login');
    return 'Admin access required — this account is not authorized.';
  }
  return err instanceof ApiError ? err.message : 'Something went wrong.';
}
