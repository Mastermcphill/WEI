import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LANE_NAMES, PHASE_1_LANES, type LaneName } from '@wei/contracts';
import { Logomark, CategoryIcon, type CategoryIconKey, themes, brand, spacing, radii, px } from '@wei/ui/native';
import { getTrustLedger, type TrustLedgerSnapshot } from '@/lib/api';
import { NotificationBadge } from '@/components/NotificationBadge';

const LANE_ICONS: Record<LaneName, CategoryIconKey> = {
  medical: 'medical',
  education: 'education',
  housing: 'housing',
  food: 'food',
  business: 'business',
  agriculture: 'agriculture',
  emergency: 'emergency',
  innovation: 'innovation',
  everyday: 'everyday',
  community: 'community',
};

export default function HomeScreen() {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<TrustLedgerSnapshot | null | undefined>(undefined);

  useEffect(() => {
    getTrustLedger()
      .then(setSnapshot)
      .catch(() => setSnapshot(null));
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Logomark size={40} />
        <View style={styles.headerActions}>
          <Pressable onPress={() => router.push('/leaderboards')}>
            <Text style={styles.link}>Leaderboards</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/circles')}>
            <Text style={styles.link}>Circles</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/cases/new')}>
            <Text style={styles.link}>Submit a case</Text>
          </Pressable>
          <NotificationBadge />
          <Pressable onPress={() => router.push('/login')}>
            <Text style={styles.link}>Log in</Text>
          </Pressable>
          <Pressable style={styles.joinButton} onPress={() => router.push('/register')}>
            <Text style={styles.joinButtonText}>Join WEI</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.h1}>We carry each other.</Text>
      <Text style={styles.body}>
        WE + I = Together, We Change Lives. Every naira is either in transit through a licensed
        processor or already at its destination — nothing sits in a WEI-held balance.
      </Text>

      <Text style={styles.h2}>Trust Ledger</Text>
      {snapshot === undefined && <Text style={styles.muted}>Loading…</Text>}
      {snapshot === null && <Text style={styles.muted}>No Trust Ledger snapshot yet.</Text>}
      {snapshot && (
        <View style={styles.statGrid}>
          <Stat label="Total members" value={snapshot.totalMembers.toLocaleString()} />
          <Stat label="Seeking help now" value={snapshot.activeSeekersCount.toLocaleString()} />
          <Stat label="Verified NGOs" value={snapshot.verifiedNgoCount.toLocaleString()} />
          <Stat label="Impact Fund" value={`₦${Number(snapshot.impactFundBalance).toLocaleString()}`} accent />
        </View>
      )}

      <Text style={styles.h2}>Browse by category</Text>
      <View style={styles.laneGrid}>
        {LANE_NAMES.map((lane) => {
          const isLive = (PHASE_1_LANES as readonly string[]).includes(lane);
          return (
            <Pressable
              key={lane}
              disabled={!isLive}
              onPress={() => router.push(`/cases/${lane}`)}
              style={[styles.laneChip, !isLive && styles.laneChipDisabled]}
            >
              <CategoryIcon category={LANE_ICONS[lane]} size={18} color={isLive ? brand.accent.default : themes.light.text.faint} />
              <Text style={[styles.laneChipText, !isLive && styles.laneChipTextDisabled]}>
                {lane.replace('_', ' ')}
                {!isLive && ' (soon)'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent && { color: brand.gold }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  content: { padding: px(spacing[4]), gap: px(spacing[5]) },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerActions: { flexDirection: 'row', gap: px(spacing[3]), alignItems: 'center' },
  link: { color: themes.light.text.secondary },
  joinButton: { backgroundColor: brand.accent.default, paddingVertical: 6, paddingHorizontal: 14, borderRadius: px(radii.pill) },
  joinButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  h1: { fontSize: 28, fontWeight: '700', color: themes.light.text.primary },
  h2: { fontSize: 18, fontWeight: '600', color: themes.light.text.primary, marginTop: px(spacing[2]) },
  body: { fontSize: 14, color: themes.light.text.secondary, lineHeight: 20 },
  muted: { color: themes.light.text.muted },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: px(spacing[3]) },
  statCard: {
    flexBasis: '47%',
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
  },
  statLabel: { fontSize: 11, textTransform: 'uppercase', color: themes.light.text.muted },
  statValue: { fontSize: 20, fontWeight: '700', color: themes.light.text.primary, marginTop: 4 },
  laneGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: px(spacing[2]) },
  laneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: brand.accent.default,
    borderRadius: px(radii.pill),
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  laneChipDisabled: { borderColor: themes.light.border },
  laneChipText: { fontSize: 13, color: brand.accent.default, textTransform: 'capitalize' },
  laneChipTextDisabled: { color: themes.light.text.faint },
});
