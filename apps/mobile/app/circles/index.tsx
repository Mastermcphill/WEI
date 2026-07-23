import { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import { listMyCircles, createCircle, ApiError, type Circle } from '@/lib/api';

// A Circle is a leaderboard affinity group (church/alumni/company giving as a unit, Vol.1 §10),
// not a fund pool — every route here requires auth but none of it is PIN-gated.
export default function CirclesScreen() {
  const { token, loading: authLoading } = useAuthToken(true);
  const router = useRouter();
  const [circles, setCircles] = useState<Circle[] | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!token) return;
    listMyCircles(token)
      .then(setCircles)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load your Circles.'));
  }, [token]);

  async function handleCreate() {
    if (!token || !name.trim()) return;
    setError(null);
    setCreating(true);
    try {
      const circle = await createCircle(name, token);
      setCircles((prev) => [...(prev ?? []), circle]);
      setName('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create the Circle — try again.');
    } finally {
      setCreating(false);
    }
  }

  if (authLoading || !token) return null;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[3]) }}
      data={circles ?? []}
      keyExtractor={(c) => c.id}
      ListHeaderComponent={
        <View style={{ gap: px(spacing[3]), marginBottom: px(spacing[4]) }}>
          <Text style={styles.intro}>
            A Circle is a group — your church, alumni association, or company — whose combined
            giving ranks together on the leaderboard. Joining a Circle doesn&apos;t move any money.
          </Text>
          <View style={styles.createRow}>
            <TextInput
              style={styles.input}
              placeholder="Circle name"
              placeholderTextColor={themes.light.text.faint}
              value={name}
              onChangeText={setName}
            />
            <Pressable
              style={[styles.button, creating && styles.buttonDisabled]}
              onPress={handleCreate}
              disabled={creating}
            >
              <Text style={styles.buttonText}>{creating ? 'Creating…' : 'Create'}</Text>
            </Pressable>
          </View>
          {error && <Text style={styles.error}>{error}</Text>}
        </View>
      }
      ListEmptyComponent={
        circles !== null ? <Text style={styles.muted}>You&apos;re not part of any Circle yet.</Text> : null
      }
      renderItem={({ item: c }) => (
        <Pressable style={styles.card} onPress={() => router.push(`/circles/${c.id}`)}>
          <Text style={styles.name}>{c.name}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  intro: { fontSize: 13, color: themes.light.text.secondary },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  error: { color: '#c4432f', fontSize: 13 },
  createRow: { flexDirection: 'row', gap: px(spacing[2]) },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
    fontSize: 14,
    color: themes.light.text.primary,
  },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), paddingHorizontal: px(spacing[4]), justifyContent: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  card: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]) },
  name: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary },
});
