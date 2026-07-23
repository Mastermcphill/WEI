import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import { getCircle, joinCircle, leaveCircle, ApiError, type CircleDetail } from '@/lib/api';

export default function CircleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, accountId, loading: authLoading } = useAuthToken(true);
  const [circle, setCircle] = useState<CircleDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    if (!token || !id) return;
    getCircle(id, token)
      .then(setCircle)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError(err instanceof ApiError ? err.message : 'Could not load this Circle.');
      });
  }, [id, token]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function handleJoin() {
    if (!token || !id) return;
    setError(null);
    setBusy(true);
    try {
      await joinCircle(id, token);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not join this Circle.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    if (!token || !id) return;
    setError(null);
    setBusy(true);
    try {
      await leaveCircle(id, token);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not leave this Circle.');
    } finally {
      setBusy(false);
    }
  }

  if (authLoading || !token) return null;

  if (notFound) {
    return (
      <View style={styles.screen}>
        <Text style={styles.muted}>Circle not found.</Text>
      </View>
    );
  }

  if (!circle) {
    return (
      <View style={styles.screen}>
        <Text style={styles.muted}>Loading…</Text>
      </View>
    );
  }

  const isMember = circle.memberships.some((m) => m.account.id === accountId);
  const isOwner = circle.ownerAccountId === accountId;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[3]) }}
      data={circle.memberships}
      keyExtractor={(m) => m.account.id}
      ListHeaderComponent={
        <View style={{ gap: px(spacing[3]), marginBottom: px(spacing[4]) }}>
          <View style={styles.header}>
            <Text style={styles.h1}>{circle.name}</Text>
            {isMember ? (
              !isOwner && (
                <Pressable style={[styles.buttonOutline, busy && styles.buttonDisabled]} onPress={handleLeave} disabled={busy}>
                  <Text style={styles.buttonOutlineText}>Leave</Text>
                </Pressable>
              )
            ) : (
              <Pressable style={[styles.button, busy && styles.buttonDisabled]} onPress={handleJoin} disabled={busy}>
                <Text style={styles.buttonText}>Join</Text>
              </Pressable>
            )}
          </View>
          {error && <Text style={styles.error}>{error}</Text>}
          <Text style={styles.sectionTitle}>Members ({circle.memberships.length})</Text>
        </View>
      }
      renderItem={({ item: m }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{m.account.displayName}</Text>
          {m.account.id === circle.ownerAccountId && (
            <View style={styles.ownerChip}>
              <Text style={styles.ownerChipText}>Owner</Text>
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0], padding: px(spacing[4]) },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h1: { fontSize: 22, fontWeight: '700', color: themes.light.text.primary },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  error: { color: '#c4432f', fontSize: 13 },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), paddingHorizontal: px(spacing[4]), paddingVertical: px(spacing[2]) },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  buttonOutline: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), paddingHorizontal: px(spacing[4]), paddingVertical: px(spacing[2]) },
  buttonOutlineText: { color: themes.light.text.primary, fontWeight: '600', fontSize: 13 },
  buttonDisabled: { opacity: 0.5 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: px(spacing[2]),
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
    marginBottom: px(spacing[2]),
  },
  name: { fontSize: 14, color: themes.light.text.primary },
  ownerChip: { backgroundColor: themes.light.bg[2], borderRadius: px(radii.pill), paddingHorizontal: 8, paddingVertical: 2 },
  ownerChipText: { fontSize: 11, color: themes.light.text.muted },
});
