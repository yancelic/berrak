import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getLang, t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';

export default function Today() {
  const insets = useSafeAreaInsets();
  const today = new Date().toLocaleDateString(getLang(), { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.lg }]}>
      <View style={styles.top}>
        <Text style={styles.date}>{today}</Text>
        <Text style={styles.question} accessibilityRole="header">
          {t('home.question')}
        </Text>
      </View>

      <View style={[styles.horizon, { paddingBottom: insets.bottom + space.lg }]}>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.record, pressed && styles.pressed]}
        >
          <Text style={styles.recordLabel}>{t('home.record')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.secondary}>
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
