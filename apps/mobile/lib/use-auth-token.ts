import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { getToken, getAccountId } from './auth-storage';

// Unlike apps/web's synchronous localStorage read, SecureStore is async — every screen that
// needs the token has a brief "loading" state before it knows whether a session exists at all.
// `requireAuth: true` redirects to /login once loading resolves with no token; pass false for
// screens where anonymous viewing is legitimate (matches apps/web's OptionalJwtAuthGuard split).
export function useAuthToken(requireAuth: boolean) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getToken(), getAccountId()]).then(([t, a]) => {
      if (cancelled) return;
      setToken(t);
      setAccountId(a);
      setLoading(false);
      if (requireAuth && !t) {
        router.replace('/login');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [requireAuth, router]);

  return { token, accountId, loading };
}
