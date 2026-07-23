import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { PHASE_1_LANES, VERIFICATION_TIERS, type LaneName, type VerificationTier } from '@wei/contracts';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { useAuthToken } from '@/lib/use-auth-token';
import { submitCase, ApiError } from '@/lib/api';

// Case submission (POST /cases) is PIN-gated (Volume 1.2 §1), same as ContributeForm. A
// submitted case starts as pending_verification and doesn't appear in public browse until an
// admin verifies it — the success state below reflects that, not a live case page.
export default function NewCaseScreen() {
  const { token, loading: authLoading } = useAuthToken(true);
  const router = useRouter();
  const [laneName, setLaneName] = useState<LaneName>(PHASE_1_LANES[0] ?? 'medical');
  const [verificationTier, setVerificationTier] = useState<VerificationTier>('T3_community');
  const [storySituation, setStorySituation] = useState('');
  const [storyNeed, setStoryNeed] = useState('');
  const [storyAfter, setStoryAfter] = useState('');
  const [storyAboutMe, setStoryAboutMe] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (authLoading || !token) return null;

  if (submitted) {
    return (
      <View style={styles.screen}>
        <Text style={styles.h1}>Case submitted</Text>
        <Text style={styles.body}>
          Your case is now pending verification. It won&apos;t appear publicly until it&apos;s
          been reviewed — we&apos;ll let you know once that&apos;s done.
        </Text>
        <Pressable onPress={() => router.replace('/')}>
          <Text style={styles.link}>Back to Trust Ledger</Text>
        </Pressable>
      </View>
    );
  }

  async function handleSubmit() {
    if (!token) return;
    setError(null);
    setSubmitting(true);
    try {
      await submitCase(
        {
          laneName,
          verificationTier,
          storySituation,
          storyNeed,
          storyAfter,
          storyAboutMe: storyAboutMe || undefined,
          goalAmount: Number(goalAmount),
        },
        token,
        pin,
      );
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your case — try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[3]) }}>
      <Text style={styles.h1}>Submit a case</Text>
      <Text style={styles.body}>
        Tell us your situation. A verifier will review this before it&apos;s visible to anyone.
      </Text>

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipRow}>
        {PHASE_1_LANES.map((lane) => (
          <Pressable
            key={lane}
            onPress={() => setLaneName(lane)}
            style={[styles.chip, laneName === lane && styles.chipSelected]}
          >
            <Text style={[styles.chipText, laneName === lane && styles.chipTextSelected]}>{lane}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>How should this be verified?</Text>
      <View style={styles.chipRow}>
        {VERIFICATION_TIERS.map((tier) => (
          <Pressable
            key={tier}
            onPress={() => setVerificationTier(tier)}
            style={[styles.chip, verificationTier === tier && styles.chipSelected]}
          >
            <Text style={[styles.chipText, verificationTier === tier && styles.chipTextSelected]}>
              {tier.replace('_', ' — ')}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Your situation — what's going on right now?"
        placeholderTextColor={themes.light.text.faint}
        multiline
        value={storySituation}
        onChangeText={setStorySituation}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="What you need — what kind of help would change this?"
        placeholderTextColor={themes.light.text.faint}
        multiline
        value={storyNeed}
        onChangeText={setStoryNeed}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="What this changes — what happens once this is funded?"
        placeholderTextColor={themes.light.text.faint}
        multiline
        value={storyAfter}
        onChangeText={setStoryAfter}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="A bit about you (optional)"
        placeholderTextColor={themes.light.text.faint}
        multiline
        value={storyAboutMe}
        onChangeText={setStoryAboutMe}
      />
      <TextInput
        style={styles.input}
        placeholder="Goal amount (₦)"
        placeholderTextColor={themes.light.text.faint}
        keyboardType="number-pad"
        value={goalAmount}
        onChangeText={setGoalAmount}
      />
      <TextInput
        style={styles.input}
        placeholder="4-digit PIN"
        placeholderTextColor={themes.light.text.faint}
        secureTextEntry
        keyboardType="number-pad"
        maxLength={4}
        value={pin}
        onChangeText={setPin}
      />

      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? 'Submitting…' : 'Submit case'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  h1: { fontSize: 22, fontWeight: '700', color: themes.light.text.primary },
  body: { fontSize: 13, color: themes.light.text.secondary, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: '600', color: themes.light.text.primary },
  link: { color: brand.accent.default, fontWeight: '600', marginTop: px(spacing[2]) },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: px(spacing[2]) },
  chip: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.pill), paddingVertical: 6, paddingHorizontal: 12 },
  chipSelected: { backgroundColor: brand.accent.default, borderColor: brand.accent.default },
  chipText: { fontSize: 12, color: themes.light.text.secondary, textTransform: 'capitalize' },
  chipTextSelected: { color: '#fff' },
  input: {
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
    fontSize: 14,
    color: themes.light.text.primary,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  error: { color: '#c4432f', fontSize: 13 },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), padding: px(spacing[3]), alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
