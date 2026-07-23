import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { PHASE_1_LANES } from '@wei/contracts';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import {
  getCategoryLeaderboard,
  getRecognitionWall,
  getCircleLeaderboard,
  setLeaderboardOptIn,
  ApiError,
  type LeaderboardEntry,
} from '@/lib/api';

// All three reads are public — leaderboards are periodic snapshots computed by an admin trigger,
// not real-time. Only Phase 1 lanes are shown, matching the rest of the app's Phase 1 restriction.
export default function LeaderboardsScreen() {
  const { token } = useAuthToken(false);
  const [categoryResults, setCategoryResults] = useState<{ lane: string; entries: LeaderboardEntry[] }[]>([]);
  const [recognitionWall, setRecognitionWall] = useState<LeaderboardEntry[]>([]);
  const [circles, setCircles] = useState<LeaderboardEntry[]>([]);
  const [optInResult, setOptInResult] = useState<'in' | 'out' | null>(null);
  const [optInError, setOptInError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all(
      PHASE_1_LANES.map((lane) =>
        getCategoryLeaderboard(lane)
          .then((entries) => ({ lane, entries }))
          .catch(() => ({ lane, entries: [] as LeaderboardEntry[] })),
      ),
    ).then(setCategoryResults);
    getRecognitionWall()
      .then(setRecognitionWall)
      .catch(() => setRecognitionWall([]));
    getCircleLeaderboard()
      .then(setCircles)
      .catch(() => setCircles([]));
  }, []);

  async function handleSetOptIn(optIn: boolean) {
    if (!token) return;
    setOptInError(null);
    setSaving(true);
    try {
      await setLeaderboardOptIn(optIn, token);
      setOptInResult(optIn ? 'in' : 'out');
    } catch (err) {
      setOptInError(err instanceof ApiError ? err.message : 'Could not update your leaderboard preference.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[5]) }}>
      <View style={{ gap: px(spacing[2]) }}>
        <Text style={styles.h1}>Leaderboards</Text>
        <Text style={styles.body}>
          Monthly snapshots of the most generous givers, by category and Circle, plus an all-time
          Recognition Wall. Only donors who chose to be named and opted in appear here — anonymous
          giving never counts toward a rank.
        </Text>
      </View>

      {token && (
        <View style={styles.optInCard}>
          <Text style={styles.body}>Choose whether your name appears on the leaderboards below.</Text>
          <View style={styles.optInButtons}>
            <Pressable style={[styles.button, saving && styles.buttonDisabled]} onPress={() => handleSetOptIn(true)} disabled={saving}>
              <Text style={styles.buttonText}>Show my name</Text>
            </Pressable>
            <Pressable style={[styles.buttonOutline, saving && styles.buttonDisabled]} onPress={() => handleSetOptIn(false)} disabled={saving}>
              <Text style={styles.buttonOutlineText}>Stay off leaderboards</Text>
            </Pressable>
          </View>
          {optInResult === 'in' && <Text style={styles.optInSuccess}>You&apos;re now eligible to appear on leaderboards.</Text>}
          {optInResult === 'out' && <Text style={styles.muted}>You&apos;ve been removed from active leaderboards.</Text>}
          {optInError && <Text style={styles.error}>{optInError}</Text>}
        </View>
      )}

      {categoryResults.map(({ lane, entries }) => (
        <LeaderboardSection
          key={lane}
          title={`${lane} — this month`}
          entries={entries}
          nameFor={(e) => e.account?.displayName ?? 'Anonymous'}
        />
      ))}

      <LeaderboardSection title="Recognition Wall — all time" entries={recognitionWall} nameFor={(e) => e.account?.displayName ?? 'Anonymous'} />

      <LeaderboardSection title="Circles — this month" entries={circles} nameFor={(e) => e.circle?.name ?? 'Circle'} />
    </ScrollView>
  );
}

function LeaderboardSection({
  title,
  entries,
  nameFor,
}: {
  title: string;
  entries: LeaderboardEntry[];
  nameFor: (entry: LeaderboardEntry) => string;
}) {
  return (
    <View style={{ gap: px(spacing[3]) }}>
      <Text style={styles.h2}>{title}</Text>
      {entries.length === 0 ? (
        <Text style={styles.muted}>No entries yet.</Text>
      ) : (
        entries.map((e) => (
          <View key={e.id} style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rank}>#{e.rank}</Text>
              <Text style={styles.name}>{nameFor(e)}</Text>
            </View>
            {e.displayAmount && <Text style={styles.amount}>₦{Number(e.totalAmount).toLocaleString()}</Text>}
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  h1: { fontSize: 22, fontWeight: '700', color: themes.light.text.primary },
  h2: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary, textTransform: 'capitalize' },
  body: { fontSize: 13, color: themes.light.text.secondary, lineHeight: 18 },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  error: { color: '#c4432f', fontSize: 13 },
  optInCard: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]), gap: px(spacing[2]) },
  optInButtons: { flexDirection: 'row', gap: px(spacing[2]) },
  optInSuccess: { color: brand.accent.default, fontSize: 13 },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), paddingHorizontal: px(spacing[3]), paddingVertical: px(spacing[2]) },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  buttonOutline: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), paddingHorizontal: px(spacing[3]), paddingVertical: px(spacing[2]) },
  buttonOutlineText: { color: themes.light.text.primary, fontWeight: '600', fontSize: 12 },
  buttonDisabled: { opacity: 0.5 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: px(spacing[2]) },
  rank: { width: 28, color: themes.light.text.muted, fontSize: 13 },
  name: { fontSize: 14, color: themes.light.text.primary },
  amount: { fontSize: 14, fontWeight: '600', color: themes.light.text.primary },
});
