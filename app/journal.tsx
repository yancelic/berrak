import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { filterDreams, listDreams, type Dream } from '@/db/dreams';
import { topTags } from '@/features/stats/stats';
import { formatNight } from '@/lib/date';
import { getLang, t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';
import { BackButton, Button, Chip, Pressy, styles as ui } from '@/lib/ui';

export default function Journal() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [dreams, setDreams] = useState<Dream[] | null>(null);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listDreams(db).then(setDreams);
    }, [db]),
  );

  if (!dreams) return <View style={ui.screen} />;
  const shown = filterDreams(dreams, query, tag);

  return (
    <View style={[ui.screen, { paddingTop: insets.top }]}>
      <BackButton />
      <FlatList
        data={shown}
        keyExtractor={(d) => String(d.id)}
        contentContainerStyle={[ui.content, { paddingBottom: insets.bottom + space.xl }]}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: space.md }}>
            <Text style={ui.title} accessibilityRole="header">
              {t('journal.title')}
            </Text>
            {dreams.length > 0 && (
              <>
                <TextInput
                  style={styles.search}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('journal.search')}
                  placeholderTextColor={colors.textMuted}
                  selectionColor={colors.accent}
                  clearButtonMode="while-editing"
                />
                <View style={ui.row}>
                  {topTags(dreams, 8).map(({ tag: name }) => (
                    <Chip key={name} label={name} selected={tag === name} onPress={() => setTag(tag === name ? null : name)} />
                  ))}
                </View>
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          dreams.length === 0 ? (
            <View style={{ gap: space.md }}>
              <Text style={ui.textMuted}>{t('journal.empty')}</Text>
              <Button label={t('home.recordText')} icon="create-outline" onPress={() => router.push('/record')} />
            </View>
          ) : (
            <Text style={ui.textMuted}>{t('journal.noMatch')}</Text>
          )
        }
        renderItem={({ item, index }) => (
          // Only the first screenful staggers; further rows just fade.
          <Animated.View entering={FadeIn.duration(320).delay(Math.min(index, 8) * 40)}>
            <Entry dream={item} />
          </Animated.View>
        )}
      />
    </View>
  );
}

function Entry({ dream }: { dream: Dream }) {
  const marks = [dream.isLucid && t('journal.lucid'), dream.audioUri && t('journal.audio')].filter(Boolean).join(' · ');
  return (
    <Pressy
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/dream/[id]', params: { id: dream.id } })}
      style={styles.entry}
    >
      <Text style={styles.date}>{formatNight(dream.dreamDate, getLang())}</Text>
      <Text style={styles.preview} numberOfLines={2}>
        {dream.title || dream.body || t('journal.audioOnly')}
      </Text>
      {marks !== '' && <Text style={styles.marks}>{marks}</Text>}
    </Pressy>
  );
}

const styles = StyleSheet.create({
  search: {
    ...font.body,
    minHeight: minTouch,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
  },
  entry: { paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.border, gap: space.xs },
  date: { ...font.caption, color: colors.textMuted },
  preview: { ...font.prose, color: colors.text },
  marks: { ...font.caption, color: colors.accent },
});
