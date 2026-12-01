import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getLang, t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';

export default function Today() {
  const insets = useSafeAreaInsets();
  const { saved } = useLocalSearchParams<{ saved?: string }>();

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => router.setParams({ saved: undefined }), 4000);
    return () => clearTimeout(timer);
  }, [saved]);
  const today = new Date().toLocaleDateString(getLang(), { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.lg }]}>
      <View style={styles.top}>
        <Text style={styles.date}>{today}</Text>
        <Text style={styles.question} accessibilityRole="header">
          {t('home.question')}
        </Text>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          {(['journal', 'stats', 'settings'] as const).map((r) => (
            <Pressable key={r} accessibilityRole="link" onPress={() => router.push(`/${r}`)} style={{ minHeight: minTouch, justifyContent: 'center' }}>
              <Text style={styles.secondaryLabel}>{t(`home.${r}`)}</Text>
            </Pressable>
          ))}
        </View>
        {saved && (
          <Text style={styles.saved} accessibilityLiveRegion="polite">
            {t('home.saved')}
          </Text>
        )}
      </View>

      <View style={[styles.horizon, { paddingBottom: insets.bottom + space.lg }]}>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.record, pressed && styles.pressed]}
          onPress={() => router.push({ pathname: '/record', params: { voice: '1' } })}
        >
          <Text style={styles.recordLabel}>{t('home.record')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.secondary} onPress={() => router.push('/record')}>
          <Text style={styles.secondaryLabel}>{t('home.recordText')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  top: { flex: 1, paddingHorizontal: space.lg, gap: space.sm },
  date: { ...font.caption, color: colors.textMuted },
  question: { ...font.title, color: colors.text },
  saved: { ...font.body, color: colors.accent, marginTop: space.md },
  horizon: {
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    gap: space.sm,
  },
  record: {
    minHeight: minTouch + space.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  recordLabel: { ...font.button, color: colors.onAccent },
  secondary: { minHeight: minTouch, alignItems: 'center', justifyContent: 'center' },
  secondaryLabel: { ...font.body, color: colors.textMuted },
});
