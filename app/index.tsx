import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { listDreams, type Dream } from '@/db/dreams';
import { dreamDateFor } from '@/features/journal/dream-date';
import { useSettings } from '@/features/settings/settings-context';
import { NightStrip } from '@/features/stats/night-strip';
import { lastNights, streak } from '@/features/stats/stats';
import { planWbtb } from '@/features/wbtb/wbtb';
import { isNight } from '@/lib/date';
import { getLang, t } from '@/lib/i18n';
import { colors, font, minTouch, space } from '@/lib/theme';
import { Button, IconButton } from '@/lib/ui';

const LINKS = [
  ['journal', 'book-outline'],
  ['stats', 'stats-chart-outline'],
  ['settings', 'settings-outline'],
] as const;

export default function Today() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const { saved } = useLocalSearchParams<{ saved?: string }>();
  const [dreams, setDreams] = useState<Dream[]>([]);

  useFocusEffect(
    useCallback(() => {
      listDreams(db).then(setDreams);
    }, [db]),
  );

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => router.setParams({ saved: undefined }), 4000);
    return () => clearTimeout(timer);
  }, [saved]);

  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const now = new Date();
  const night = isNight(now);
  const tonight = dreamDateFor(now);
  const days = streak(dreams, tonight);
  const wbtb = settings.wbtbEnabled ? planWbtb(now, settings.bedtime, settings.wbtbHours, 1)[0] : null;
  const recordVoice = () => router.push({ pathname: '/record', params: { voice: '1' } });
  const recordText = () => router.push('/record');

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.links}>
        {LINKS.map(([r, icon]) => (
          <IconButton key={r} icon={icon} label={t(`home.${r}`)} color={colors.textMuted} onPress={() => router.push(`/${r}`)} />
        ))}
      </View>

      <View style={styles.top}>
        <Text style={styles.date}>
          {now.toLocaleDateString(getLang(), { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
        {night ? (
          <>
            <Text style={styles.title} accessibilityRole="header">
              {t('intention.title')}
            </Text>
            <Text style={styles.intention}>{settings.intention || t('intention.default')}</Text>
            {wbtb && (
              <Text style={styles.muted}>
                {t('home.wbtbAt', { time: wbtb.toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' }) })}
              </Text>
            )}
            <Button
              label={t('home.editIntention')}
              kind="secondary"
              onPress={() => router.push('/intention')}
              style={{ alignSelf: 'flex-start' }}
            />
          </>
        ) : (
          <Text style={styles.title} accessibilityRole="header">
            {t('home.question')}
          </Text>
        )}
        {saved && (
          <Animated.Text entering={FadeIn.duration(400)} exiting={FadeOut.duration(600)} style={styles.saved} accessibilityLiveRegion="polite">
            {t('home.saved')}
          </Animated.Text>
        )}
      </View>

      {/* The horizon: the last 14 nights, lit where a dream was recorded. */}
      <View style={[styles.horizon, { paddingBottom: insets.bottom + space.lg }]}>
        <NightStrip nights={lastNights(dreams, tonight, 14)} glowLast={!!saved} />
        <Text style={styles.caption}>{days > 0 ? t('home.streak', { count: days }) : t('home.noStreak')}</Text>
        {night ? (
          <Button label={t('home.recordText')} icon="create-outline" kind="secondary" onPress={recordText} />
        ) : (
          <>
            <Button label={t('home.record')} icon="mic-outline" onPress={recordVoice} style={{ minHeight: minTouch + space.md }} />
            <Button label={t('home.recordText')} icon="create-outline" kind="quiet" onPress={recordText} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  links: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.sm },
  top: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.md, gap: space.md },
  date: { ...font.caption, color: colors.textMuted },
  title: { ...font.title, color: colors.text },
  intention: { ...font.prose, fontSize: 22, lineHeight: 32, color: colors.accent },
  muted: { ...font.body, color: colors.textMuted },
  saved: { ...font.body, color: colors.accent },
  horizon: { backgroundColor: colors.surface, paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.sm },
  caption: { ...font.caption, color: colors.textMuted },
});
