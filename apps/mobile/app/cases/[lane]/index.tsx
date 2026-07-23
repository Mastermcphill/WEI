import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PriorityBandChip, themes, brand, spacing, radii, px } from '@wei/ui/native';
import { listCasesByLane, type CaseSummary } from '@/lib/api';

// Category browse — Volume 0 §7/Article VIII: the ONLY place a case is discoverable from, scoped
// to one lane. No search field anywhere on this screen, deliberately, matching apps/web.
export default function LaneBrowseScreen() {
  const { lane } = useLocalSearchParams<{ lane: string }>();
  const router = useRouter();
  const [cases, setCases] = useState<CaseSummary[] | null>(null);

  useEffect(() => {
    if (!lane) return;
    listCasesByLane(lane).then(setCases);
  }, [lane]);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[3]) }}
      data={cases ?? []}
      keyExtractor={(c) => c.id}
      ListEmptyComponent={
        cases !== null ? <Text style={styles.muted}>No active cases in this category right now.</Text> : null
      }
      renderItem={({ item: c }) => {
        const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Number(c.goalAmount)) * 100));
        return (
          <Pressable style={styles.card} onPress={() => router.push(`/cases/${lane}/${c.id}`)}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{c.account.displayName}</Text>
              <PriorityBandChip band={c.priorityBand} />
            </View>
            {c.account.generalLocation && <Text style={styles.muted}>{c.account.generalLocation}</Text>}
            <Text style={styles.need}>{c.storyNeed}</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.muted}>
              ₦{Number(c.raisedAmount).toLocaleString()} of ₦{Number(c.goalAmount).toLocaleString()} ({pct}%)
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  card: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]), gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary },
  need: { fontSize: 13, color: themes.light.text.secondary },
  progressTrack: { height: 6, borderRadius: px(radii.pill), backgroundColor: themes.light.bg[2], overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: brand.accent.default },
});
