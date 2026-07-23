import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { themes, brand, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import { listNotifications } from '@/lib/api';

// No push/email/SMS delivery exists yet (Vol.3 §8 backlog) — this polls rather than subscribing
// to anything. Renders in the neutral accent color, deliberately not an alarm/red badge (Vol.4
// §2: never optimize engagement through urgency).
const POLL_INTERVAL_MS = 30_000;

export function NotificationBadge() {
  const { token } = useAuthToken(false);
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState<number | null>(null);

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
    <Pressable style={styles.row} onPress={() => router.push('/notifications')}>
      <Text style={styles.link}>Notifications</Text>
      {!!unreadCount && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unreadCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  link: { color: themes.light.text.secondary },
  badge: { backgroundColor: brand.accent.default, borderRadius: px(radii.pill), paddingHorizontal: 6, paddingVertical: 1 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
});
