import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { themes } from '@wei/ui/native';

// Single Stack navigator for the whole app — matches the golden path apps/web covers (home →
// browse → case detail → contribute, plus register → set-pin → login), not the full nav
// structure a production app would eventually want (tabs, modals, etc.).
export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: themes.light.bg[0] },
          headerTintColor: themes.light.text.primary,
          contentStyle: { backgroundColor: themes.light.bg[0] },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'WEI' }} />
        <Stack.Screen name="login" options={{ title: 'Log in' }} />
        <Stack.Screen name="register" options={{ title: 'Create account' }} />
        <Stack.Screen name="set-pin" options={{ title: 'Set your PIN' }} />
        <Stack.Screen name="cases/[lane]/index" options={{ title: 'Browse' }} />
        <Stack.Screen name="cases/[lane]/[id]" options={{ title: 'Case' }} />
        <Stack.Screen name="cases/new" options={{ title: 'Submit a case' }} />
        <Stack.Screen name="leaderboards" options={{ title: 'Leaderboards' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="circles/index" options={{ title: 'Circles' }} />
        <Stack.Screen name="circles/[id]" options={{ title: 'Circle' }} />
      </Stack>
    </>
  );
}
