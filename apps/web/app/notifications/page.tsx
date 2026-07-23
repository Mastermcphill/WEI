'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { NOTIFICATION_TYPES, NOTIFICATION_LABELS, type NotificationType } from '@wei/contracts';
import { getToken } from '@/lib/auth-client';
import {
  listNotifications,
  markNotificationRead,
  getNotificationPreferences,
  setNotificationPreference,
  ApiError,
  type Notification,
} from '@/lib/api';

// In-app only, no push/email/SMS delivery yet — this page is a plain polled list, not a
// real-time feed. Empty state reads plain-factual, no urgency/FOMO copy (Vol.0 §14 — never
// optimize engagement through addiction).
export default function NotificationsPage() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [notifications, setNotifications] = useState<Notification[] | null>(null);
  const [preferences, setPreferences] = useState<Record<NotificationType, boolean> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToken(getToken());
  }, []);

  useEffect(() => {
    if (!token) return;
    listNotifications(token)
      .then(setNotifications)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load notifications.'));
    getNotificationPreferences(token).then(setPreferences).catch(() => setPreferences(null));
  }, [token]);

  async function handleMarkRead(id: string) {
    if (!token) return;
    try {
      await markNotificationRead(id, token);
      setNotifications((prev) => prev?.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)) ?? null);
    } catch {
      // Non-critical — leave it unread rather than surfacing a disruptive error for a read-receipt.
    }
  }

  async function handleTogglePreference(type: NotificationType, enabled: boolean) {
    if (!token) return;
    setPreferences((prev) => (prev ? { ...prev, [type]: enabled } : prev));
    try {
      await setNotificationPreference(type, enabled, token);
    } catch (err) {
      setPreferences((prev) => (prev ? { ...prev, [type]: !enabled } : prev));
      setError(err instanceof ApiError ? err.message : 'Could not update that preference.');
    }
  }

  if (token === undefined) return null;

  if (!token) {
    return (
      <p className="rounded-md border border-light-border p-4 text-sm dark:border-dark-border">
        <Link href="/login" className="text-accent-default hover:underline">
          Log in
        </Link>{' '}
        to see your notifications.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        {error && <p className="mt-2 text-sm text-semantic-danger">{error}</p>}
        {notifications === null ? (
          <p className="mt-3 text-sm text-light-text-muted dark:text-dark-text-muted">Loading…</p>
        ) : notifications.length === 0 ? (
          <p className="mt-3 text-sm text-light-text-muted dark:text-dark-text-muted">No notifications yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`rounded-md border p-4 text-sm ${
                  n.readAt
                    ? 'border-light-border dark:border-dark-border'
                    : 'border-accent-default bg-light-bg-2 dark:bg-dark-bg-2'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{n.title}</p>
                    <p className="mt-1 text-light-text-secondary dark:text-dark-text-secondary">{n.body}</p>
                    <p className="mt-1 text-xs text-light-text-muted dark:text-dark-text-muted">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.readAt && (
                    <button
                      onClick={() => handleMarkRead(n.id)}
                      className="shrink-0 whitespace-nowrap text-xs text-accent-default hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">What you get notified about</h2>
        {preferences && (
          <ul className="mt-3 space-y-2">
            {NOTIFICATION_TYPES.map((type) => (
              <li key={type} className="flex items-center justify-between rounded-md border border-light-border p-3 text-sm dark:border-dark-border">
                <span>{NOTIFICATION_LABELS[type]}</span>
                <input
                  type="checkbox"
                  checked={preferences[type]}
                  onChange={(e) => handleTogglePreference(type, e.target.checked)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
