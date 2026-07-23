import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ACCOUNT_TYPES, type AccountType } from '@wei/contracts';
import { themes, brand, spacing, radii, px } from '@wei/ui/native';
import { register, ApiError } from '@/lib/api';
import { saveToken, saveAccountId } from '@/lib/auth-storage';

export default function RegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const result = await register({ email, password, displayName, accountType });
      await saveToken(result.accessToken);
      await saveAccountId(result.accountId);
      // PIN required before any sensitive action (Volume 1.2 §1) — send straight there, same
      // flow as apps/web's register page.
      router.replace('/set-pin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed — try again.');
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: px(spacing[4]), gap: px(spacing[3]) }}>
      <Text style={styles.h1}>Create an account</Text>
      <TextInput
        style={styles.input}
        placeholder="Display name"
        placeholderTextColor={themes.light.text.faint}
        value={displayName}
        onChangeText={setDisplayName}
      />
      <View style={styles.chipRow}>
        {ACCOUNT_TYPES.map((t) => (
          <Pressable
            key={t}
            onPress={() => setAccountType(t)}
            style={[styles.chip, accountType === t && styles.chipSelected]}
          >
            <Text style={[styles.chipText, accountType === t && styles.chipTextSelected]}>{t.replace('_', ' ')}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={themes.light.text.faint}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password (min. 8 characters)"
        placeholderTextColor={themes.light.text.faint}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable style={[styles.button, submitting && styles.buttonDisabled]} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? 'Creating account…' : 'Sign up'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themes.light.bg[0] },
  h1: { fontSize: 24, fontWeight: '700', color: themes.light.text.primary },
  input: {
    borderWidth: 1,
    borderColor: themes.light.border,
    borderRadius: px(radii.md),
    padding: px(spacing[3]),
    fontSize: 14,
    color: themes.light.text.primary,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: px(spacing[2]) },
  chip: { borderWidth: 1, borderColor: themes.light.border, borderRadius: px(radii.pill), paddingVertical: 6, paddingHorizontal: 12 },
  chipSelected: { backgroundColor: brand.accent.default, borderColor: brand.accent.default },
  chipText: { fontSize: 12, color: themes.light.text.secondary, textTransform: 'capitalize' },
  chipTextSelected: { color: '#fff' },
  error: { color: '#c4432f', fontSize: 13 },
  button: { backgroundColor: brand.accent.default, borderRadius: px(radii.md), padding: px(spacing[3]), alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
