import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { deleteDream, getDream, type Dream } from '@/db/dreams';
import { deleteAudio } from '@/features/journal/audio-files';
import { AudioPlayback } from '@/features/journal/audio-playback';
import { formatNight } from '@/lib/date';
import { getLang, t } from '@/lib/i18n';
import { font, colors, space } from '@/lib/theme';
import { Button, Screen, SectionLabel, styles as ui } from '@/lib/ui';

export default function DreamDetail() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [dream, setDream] = useState<Dream | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      getDream(db, Number(id)).then(setDream);
    }, [db, id]),
  );

  if (dream === undefined) return <View style={ui.screen} />;
  if (dream === null) {
    return (
      <Screen title={t('dream.missing')}>
        <Button label={t('common.back')} kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const confirmDelete = () =>
    Alert.alert(t('dream.deleteTitle'), t('dream.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('dream.delete'),
        style: 'destructive',
        onPress: async () => {
          const audioUri = await deleteDream(db, dream.id);
          if (audioUri) deleteAudio(audioUri);
          router.back();
        },
      },
    ]);

  const details = [
    dream.isLucid && t('journal.lucid'),
    dream.clarity && t('record.clarityValue', { value: dream.clarity }),
    dream.mood && t(`mood.${dream.mood}`),
  ].filter(Boolean);

  return (
    <Screen
      title={dream.title || formatNight(dream.dreamDate, getLang())}
      footer={
        <>
          <Button
            label={t('dream.edit')}
            icon="create-outline"
            kind="secondary"
            onPress={() => router.push({ pathname: '/record', params: { id: dream.id } })}
          />
          <Button label={t('dream.delete')} icon="trash-outline" kind="quiet" onPress={confirmDelete} />
        </>
      }
    >
      {dream.title !== '' && <Text style={ui.textMuted}>{formatNight(dream.dreamDate, getLang())}</Text>}
      {dream.audioUri && <AudioPlayback uri={dream.audioUri} />}
      {dream.body !== '' && <Text style={{ ...font.prose, color: colors.text }}>{dream.body}</Text>}
      {details.length > 0 && <Text style={{ ...font.body, color: colors.accent }}>{details.join(' · ')}</Text>}
      {dream.tags.length > 0 && (
        <View style={{ gap: space.xs }}>
          <SectionLabel>{t('record.tags')}</SectionLabel>
          <Text style={ui.text}>{dream.tags.join(', ')}</Text>
        </View>
      )}
    </Screen>
  );
}
