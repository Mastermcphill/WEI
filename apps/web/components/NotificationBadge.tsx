'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getToken } from '@/lib/auth-client';
import { listNotifications } from '@/lib/api';

// No push/email/SMS delivery exists yet (Vol.3 §8 backlog) — this polls rather than subscribing
// to anything. Renders in the neutral accent color, deliberately not an alarm/red badge (Vol.4
// §2: never optimize engagement through urgency).
const POLL_INTERVAL_MS = 30_000;

export function NotificationBadge() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

  useEffect(() => {
    setToken(getToken());
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    function poll() {
      listNotifications(token!, true)
        .then((notifications) => {
          if (!cancelled) setUnreadCount(notifications.length);
        })
        .catch(() => {
          if (!cancelled) setUnreadCount(null);
        });
    }
    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token]);

  if (!token) return null;

  return (
    <Link href="/notifications" className="flex items-center gap-1">
      Notifications
      {!!unreadCount && (
        <span className="rounded-pill bg-accent-default px-1.5 py-0.5 text-xs font-medium text-white">{unreadCount}</span>
      )}
    </Link>
  );
}
