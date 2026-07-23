import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { initializeContribution, ApiError } from '@/lib/api';
import { useAuthToken } from '@/lib/use-auth-token';

// Donations are PIN-gated (Volume 1.2 §1) — sent via the x-wei-pin header, matching apps/api's
// PinGuard contract exactly (same as apps/web's ContributeForm). The Korapay checkout itself is
// a web flow, so it opens in an in-app browser tab (expo-web-browser) rather than a WebView —
// gives the user the platform's own trusted browser chrome for entering card details, rather
// than an unbranded embedded WebView a phishing app could also produce.
export function ContributeForm({ caseId }: { caseId: string }) {
  const router = useRouter();
  const { token, loading } = useAuthToken(false);
  const [amount, setAmount] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;

  if (!token) {
    return (
      <View style={styles.card}>
        <Text style={styles.muted}>
          <Text style={styles.link} onPress={() => router.push('/login')}>
            Log in
          </Text>{' '}
          to support this case.
        </Text>
      </View>
    );
  }

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const result = await initializeContribution(caseId, { amount: Number(amount), email }, token!, pin);
      await WebBrowser.openBrowserAsync(result.checkoutUrl);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong — try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Support this case</Text>
      <TextInput
        style={styles.input}
        placeholder="Amount (₦)"
        placeholderTextColor={themes.light.text.faint}
        keyboardType="number-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <TextInput
        style={styles.input}
        placeholder="Email for your receipt"
        placeholderTextColor={themes.light.text.faint}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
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
        <Text style={styles.buttonText}>{submitting ? 'Opening checkout…' : 'Support This Case'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.md), padding: px(spacing[3]), gap: px(spacing[2]) },
  title: { fontWeight: '600', color: themes.light.text.primary },
  muted: { color: themes.light.text.muted, fontSize: 13 },
  link: { color: brand.accent.default, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
    fontSize: 14,
    color: themes.light.text.primary,
  },
  error: { color: '#c4432f', fontSize: 13 },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), padding: px(spacing[3]), alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
