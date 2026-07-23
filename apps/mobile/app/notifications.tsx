import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, StyleSheet } from 'react-native';
import { NOTIFICATION_TYPES, NOTIFICATION_LABELS, type NotificationType } from '@wei/contracts';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import {
  listNotifications,
  markNotificationRead,
  getNotificationPreferences,
  setNotificationPreference,
  ApiError,
  type Notification,
} from '@/lib/api';

// In-app only, no push/email/SMS delivery yet — this screen is a plain polled list, not a
// real-time feed. Empty state reads plain-factual, no urgency/FOMO copy (Vol.0 §14).
export default function NotificationsScreen() {
  const { token, loading: authLoading } = useAuthToken(true);
  const [notifications, setNotifications] = useState<Notification[] | null>(null);
  const [preferences, setPreferences] = useState<Record<NotificationType, boolean> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    listNotifications(token)
      .then(setNotifications)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load notifications.'));
    getNotificationPreferences(token)
      .then((prefs) => setPreferences(prefs as Record<NotificationType, boolean>))
      .catch(() => setPreferences(null));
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

  if (authLoading || !token) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[5]) }}>
      <View style={{ gap: px(spacing[3]) }}>
        <Text style={styles.h1}>Notifications</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        {notifications === null ? (
          <Text style={styles.muted}>Loading…</Text>
        ) : notifications.length === 0 ? (
          <Text style={styles.muted}>No notifications yet.</Text>
        ) : (
          notifications.map((n) => (
            <View key={n.id} style={[styles.card, !n.readAt && styles.cardUnread]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{n.title}</Text>
                {!n.readAt && (
                  <Pressable onPress={() => handleMarkRead(n.id)}>
                    <Text style={styles.link}>Mark read</Text>
                  </Pressable>
                )}
              </View>
              <Text style={styles.body}>{n.body}</Text>
              <Text style={styles.muted}>{new Date(n.createdAt).toLocaleString()}</Text>
            </View>
          ))
        )}
      </View>

      <View style={{ gap: px(spacing[2]) }}>
        <Text style={styles.h2}>What you get notified about</Text>
        {preferences &&
          NOTIFICATION_TYPES.map((type) => (
            <View key={type} style={styles.prefRow}>
              <Text style={styles.prefLabel}>{NOTIFICATION_LABELS[type]}</Text>
              <Switch
                value={preferences[type]}
                onValueChange={(v) => handleTogglePreference(type, v)}
                trackColor={{ true: brand.accent.default }}
              />
            </View>
          ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  h1: { fontSize: 22, fontWeight: '700', color: themes.light.text.primary },
  h2: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  error: { color: '#c4432f', fontSize: 13 },
  link: { color: brand.accent.default, fontWeight: '600', fontSize: 12 },
  card: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]), gap: 4 },
  cardUnread: { borderColor: brand.accent.default, backgroundColor: themes.light.bg[2] },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: px(spacing[2]) },
  cardTitle: { fontSize: 14, fontWeight: '600', color: themes.light.text.primary },
  body: { fontSize: 13, color: themes.light.text.secondary },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
  },
  prefLabel: { flex: 1, fontSize: 13, color: themes.light.text.primary, paddingRight: px(spacing[2]) },
});
