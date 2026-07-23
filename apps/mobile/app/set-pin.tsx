import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { setPin, ApiError } from '@/lib/api';
import { useAuthToken } from '@/lib/use-auth-token';

export default function SetPinScreen() {
  const router = useRouter();
  const { token, loading } = useAuthToken(true);
  const [pin, setPinValue] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;

  async function handleSubmit() {
    setError(null);
    if (pin !== confirmPin) {
      setError('PINs do not match');
      return;
    }
    if (!token) return;
    setSubmitting(true);
    try {
      await setPin(token, pin);
      router.replace('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not set PIN — try again.');
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.h1}>Set your PIN</Text>
      <Text style={styles.body}>
        Your password gets you in; this 4-digit PIN is required for sensitive actions —
        donations, posting a request, and more.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="4-digit PIN"
        placeholderTextColor={themes.light.text.faint}
        secureTextEntry
        keyboardType="number-pad"
        maxLength={4}
        value={pin}
        onChangeText={setPinValue}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm PIN"
        placeholderTextColor={themes.light.text.faint}
        secureTextEntry
        keyboardType="number-pad"
        maxLength={4}
        value={confirmPin}
        onChangeText={setConfirmPin}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? 'Saving…' : 'Save PIN'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0], padding: px(spacing[4]), gap: px(spacing[3]) },
  h1: { fontSize: 24, fontWeight: '700', color: themes.light.text.primary },
  body: { fontSize: 14, color: themes.light.text.secondary, lineHeight: 20 },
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
