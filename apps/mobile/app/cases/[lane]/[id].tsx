import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { getCase, type CaseDetail } from '@/lib/api';
import { ContributeForm } from '@/components/ContributeForm';

export default function CaseDetailScreen() {
  const { id } = useLocalSearchParams<{ lane: string; id: string }>();
  const [c, setCase] = useState<CaseDetail | null>(null);

  useEffect(() => {
    if (!id) return;
    getCase(id).then(setCase);
  }, [id]);

  if (!c) return null;

  const pct = Math.min(100, Math.round((Number(c.raisedAmount) / Number(c.goalAmount)) * 100));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[4]) }}>
      <View>
        <Text style={styles.h1}>{c.account.displayName}</Text>
        {c.account.generalLocation && <Text style={styles.muted}>{c.account.generalLocation}</Text>}
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.body}>
          ₦{Number(c.raisedAmount).toLocaleString()} raised of ₦{Number(c.goalAmount).toLocaleString()} ({pct}%)
        </Text>
      </View>

      <ContributeForm caseId={c.id} />

      <Section title="My situation" text={c.storySituation} />
      <Section title="What I need" text={c.storyNeed} />
      <Section title="What this changes" text={c.storyAfter} />
      {c.storyAboutMe && <Section title="A bit about me" text={c.storyAboutMe} />}

      {c.updates.length > 0 && (
        <View>
          <Text style={styles.h2}>Updates</Text>
          {c.updates.map((u) => (
            <View key={u.id} style={styles.updateItem}>
              <Text style={styles.body}>{u.text}</Text>
              <Text style={styles.muted}>{new Date(u.postedAt).toLocaleDateString()}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <View>
      <Text style={styles.h2}>{title}</Text>
      <Text style={styles.body}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  h1: { fontSize: 22, fontWeight: '700', color: themes.light.text.primary },
  h2: { fontSize: 16, fontWeight: '600', color: themes.light.text.primary, marginBottom: 4 },
  body: { fontSize: 14, color: themes.light.text.secondary, lineHeight: 20 },
  muted: { color: themes.light.text.muted, fontSize: 12 },
  progressCard: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]), gap: 6 },
  progressTrack: { height: 8, borderRadius: px(radii.pill), backgroundColor: themes.light.bg[2], overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: brand.accent.default },
  updateItem: { borderLeftWidth: 2, borderLeftColor: brand.accent.default, paddingLeft: px(spacing[2]), marginBottom: px(spacing[2]) },
});
