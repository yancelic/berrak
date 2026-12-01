import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { listDreams, type Dream } from '@/db/dreams';
import { dreamDateFor } from '@/features/journal/dream-date';
import { NightStrip } from '@/features/stats/night-strip';
import { lastNights, streak, summary, topTags } from '@/features/stats/stats';
import { t } from '@/lib/i18n';
import { colors, font, radius, space } from '@/lib/theme';
import { Chip, Screen, SectionLabel, styles as ui } from '@/lib/ui';

export default function Stats() {
  const db = useSQLiteContext();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [days, setDays] = useState<7 | 30>(7);

  useFocusEffect(
    useCallback(() => {
      listDreams(db).then(setDreams);
    }, [db]),
  );

  const night = dreamDateFor(new Date());
  const s = summary(dreams, night, days);
  const tags = topTags(dreams, 6);
  const maxTag = tags[0]?.count ?? 1;

  const tiles: [string, number][] = [
    [t('stats.dreams'), s.dreams],
    [t('stats.lucid'), s.lucid],
    [t('stats.nights'), s.nights],
    [t('stats.streak'), streak(dreams, night)],
  ];

  return (
    <Screen title={t('stats.title')}>
      <View style={ui.row}>
        <Chip label={t('stats.week')} selected={days === 7} onPress={() => setDays(7)} />
        <Chip label={t('stats.month')} selected={days === 30} onPress={() => setDays(30)} />
      </View>

      <View style={styles.tiles}>
        {tiles.map(([label, value]) => (
          <View key={label} style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
            <Text style={styles.value}>{value}</Text>
            <Text style={ui.textMuted}>{label}</Text>
          </View>
        ))}
      </View>

      <SectionLabel>{t('stats.chart', { count: days })}</SectionLabel>
      <NightStrip nights={lastNights(dreams, night, days)} height={40} />
      <Text style={styles.legend}>{t('stats.chartLegend')}</Text>

      <SectionLabel>{t('stats.tags')}</SectionLabel>
      {tags.length === 0 ? (
        <Text style={ui.textMuted}>{t('stats.noTags')}</Text>
      ) : (
        tags.map(({ tag, count }) => (
          <View key={tag} style={{ gap: space.xs }} accessible accessibilityLabel={`${tag}: ${count}`}>
            <View style={styles.tagRow}>
              <Text style={ui.text}>{tag}</Text>
              <Text style={ui.textMuted}>{count}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${(count / maxTag) * 100}%` }]} />
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: { flexBasis: '48%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md },
  value: { ...font.title, fontSize: 34, lineHeight: 42, color: colors.text },
  legend: { ...font.caption, color: colors.textMuted },
  tagRow: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, backgroundColor: colors.surface, borderRadius: 4 },
  bar: { height: 8, backgroundColor: colors.accent, borderRadius: 4 },
});
