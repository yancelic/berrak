import { NunitoSans_400Regular, NunitoSans_600SemiBold } from '@expo-google-fonts/nunito-sans';
import { SourceSerif4_400Regular } from '@expo-google-fonts/source-serif-4';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { migrate } from '@/db/migrations';
import { useNotifications } from '@/features/reality-check/use-notifications';
import { SettingsProvider, useSettings } from '@/features/settings/settings-context';
import { colors } from '@/lib/theme';

function Navigator() {
  const { settings } = useSettings();
  useNotifications(settings);
  // Remount on language change so every screen re-reads its strings.
  return (
    <Stack
      key={settings.lang ?? 'device'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'fade_from_bottom',
        animationDuration: 280,
      }}
    >
      {/* Recording rises from the thumb, like a sheet. */}
      <Stack.Screen name="record" options={{ animation: 'slide_from_bottom', gestureDirection: 'vertical' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ SourceSerif4_400Regular, NunitoSans_400Regular, NunitoSans_600SemiBold });
  // A font error falls back to system fonts rather than blocking the app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SQLiteProvider databaseName="berrak.db" onInit={migrate}>
      <SettingsProvider>
        <StatusBar style="light" />
        <Navigator />
      </SettingsProvider>
    </SQLiteProvider>
  );
}
