import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// expo-secure-store wraps iOS Keychain / Android Keystore — meaningfully better than the
// localStorage approach apps/web and apps/admin use (that's a documented known gap in both;
// mobile gets the more secure primitive for free from the platform). Still not a full session
// model (no revocation-aware refresh, no expiry handling beyond what the JWT itself carries) —
// same auth-hardening backlog as the web apps, just starting from a better baseline.
//
// SecureStore has no web implementation at all — every method throws
// "_ExpoSecureStore.default.getValueWithKeyAsync is not a function" when this app runs via
// `expo start --web` (react-native-web). Since the web target is a real, supported way to run
// this app (see README), fall back to localStorage there; native builds still get the Keychain/
// Keystore-backed primitive. This mirrors apps/web's own (documented, equally-XSS-exposed)
// localStorage session storage — no worse than the existing web baseline.
const TOKEN_KEY = 'wei_access_token';
const ACCOUNT_ID_KEY = 'wei_account_id';

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export function saveToken(token: string): Promise<void> {
  return setItem(TOKEN_KEY, token);
}

export function getToken(): Promise<string | null> {
  return getItem(TOKEN_KEY);
}

export function saveAccountId(accountId: string): Promise<void> {
  return setItem(ACCOUNT_ID_KEY, accountId);
}

export function getAccountId(): Promise<string | null> {
  return getItem(ACCOUNT_ID_KEY);
}

export async function clearToken(): Promise<void> {
  await deleteItem(TOKEN_KEY);
  await deleteItem(ACCOUNT_ID_KEY);
}
