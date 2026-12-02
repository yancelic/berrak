import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { getDream, insertDream, listDreams, MOODS, updateDream, type DreamInput, type Mood } from '@/db/dreams';
import { deleteAudio, persistAudio } from '@/features/journal/audio-files';
import { AudioPlayback } from '@/features/journal/audio-playback';
import { ClarityPicker } from '@/features/journal/clarity-picker';
import { dreamDateFor } from '@/features/journal/dream-date';
import { VoiceRecorder } from '@/features/journal/voice-recorder';
import { topTags } from '@/features/stats/stats';
import { t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';
import { Button, Chip, Screen, SectionLabel, styles as ui } from '@/lib/ui';

type Form = Omit<DreamInput, 'tags'> & { tags: string };

const splitTags = (text: string) => text.split(',');

export default function Record() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ id?: string; voice?: string }>();
  const editId = params.id ? Number(params.id) : null;

  const [form, setForm] = useState<Form>({
    dreamDate: dreamDateFor(new Date()),
    title: '',
    body: '',
    audioUri: null,
    isLucid: false,
    clarity: null,
    mood: null,
    tags: '',
  });
  const [savedAudio, setSavedAudio] = useState<string | null>(null); // the stored file before this edit
  const [tempAudio, setTempAudio] = useState(false); // form.audioUri is still in the cache
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(editId === null);
  const [dirty, setDirty] = useState(false);
  // The home button starts recording once; after that the recorder waits for a tap.
  const [autoStart, setAutoStart] = useState(params.voice === '1');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<'emptyBody' | 'saveFailed' | null>(null);

  useEffect(() => {
    listDreams(db).then((all) => setSuggestions(topTags(all, 12).map((x) => x.tag)));
    if (editId === null) return;
    getDream(db, editId).then((d) => {
      if (d) {
        setForm({ ...d, tags: d.tags.join(', ') });
        setSavedAudio(d.audioUri);
      }
      setLoaded(true);
    });
  }, [db, editId]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    setError(null);
  };

  // A half-asleep swipe must not throw a dream away.
  const allowLeave = usePreventRemove(dirty && !saving, ({ repeat }) => {
    Alert.alert(t('record.discardTitle'), undefined, [
      { text: t('record.discardKeep'), style: 'cancel' },
      { text: t('record.discardConfirm'), style: 'destructive', onPress: repeat },
    ]);
  });

  async function save() {
    if (saving) return;
    if (!form.body.trim() && !form.audioUri) return setError('emptyBody');
    setSaving(true);
    try {
      let audioUri = form.audioUri;
      if (audioUri && tempAudio) {
        audioUri = await persistAudio(audioUri);
        // From here on the file lives in the app folder, so a retry must not move it again.
        setForm((f) => ({ ...f, audioUri }));
        setTempAudio(false);
      }
      const input = { ...form, audioUri, tags: splitTags(form.tags) };
      if (editId === null) await insertDream(db, input);
      else await updateDream(db, editId, input);
      if (savedAudio && savedAudio !== audioUri) deleteAudio(savedAudio);
      allowLeave();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (editId === null) router.dismissTo({ pathname: '/', params: { saved: '1' } });
      else router.back();
    } catch {
      setSaving(false);
      setError('saveFailed');
    }
  }

  if (!loaded) return <View style={ui.screen} />;

  const currentTags = splitTags(form.tags).map((x) => x.trim().toLocaleLowerCase('tr'));
  const addTag = (tag: string) => set('tags', [...splitTags(form.tags).filter((x) => x.trim()), tag].join(', '));

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        title={editId === null ? t('home.record') : t('dream.edit')}
        footer={
          <>
            {error && (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {t(`record.${error}`)}
              </Text>
            )}
            <Button label={t('record.save')} onPress={save} busy={saving} />
          </>
        }
      >
        {form.audioUri ? (
          <View style={{ gap: space.sm }}>
            <AudioPlayback uri={form.audioUri} />
            <Button
              label={t('voice.remove')}
              icon="trash-outline"
              kind="quiet"
              onPress={() => {
                if (tempAudio && form.audioUri) deleteAudio(form.audioUri);
                setTempAudio(false);
                set('audioUri', null);
              }}
            />
          </View>
        ) : (
          <VoiceRecorder
            autoStart={autoStart}
            onRecorded={(uri) => {
              setAutoStart(false);
              setTempAudio(true);
              set('audioUri', uri);
            }}
          />
        )}

        <TextInput
          style={styles.body}
          value={form.body}
          onChangeText={(text) => set('body', text)}
          placeholder={t('record.placeholder')}
          placeholderTextColor={colors.textMuted}
          multiline
          autoFocus={editId === null && params.voice !== '1'}
          textAlignVertical="top"
          selectionColor={colors.accent}
        />

        <View style={styles.switchRow}>
          <Text style={[ui.text, { flex: 1 }]}>{t('record.lucid')}</Text>
          <Switch
            value={form.isLucid}
            onValueChange={(v) => set('isLucid', v)}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.text}
            accessibilityLabel={t('record.lucid')}
          />
        </View>

        <SectionLabel>{t('record.clarity')}</SectionLabel>
        <ClarityPicker value={form.clarity} onChange={(v) => set('clarity', v)} />

        <SectionLabel>{t('record.mood')}</SectionLabel>
        <View style={ui.row}>
          {MOODS.map((m: Mood) => (
            <Chip key={m} label={t(`mood.${m}`)} selected={form.mood === m} onPress={() => set('mood', form.mood === m ? null : m)} />
          ))}
        </View>

        <SectionLabel>{t('record.titleLabel')}</SectionLabel>
        <TextInput
          style={styles.field}
          value={form.title}
          onChangeText={(text) => set('title', text)}
          placeholder={t('record.titlePlaceholder')}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
        />

        <SectionLabel>{t('record.tags')}</SectionLabel>
        <TextInput
          style={styles.field}
          value={form.tags}
          onChangeText={(text) => set('tags', text)}
          placeholder={t('record.tagsPlaceholder')}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          autoCapitalize="none"
        />
        <View style={ui.row}>
          {suggestions
            .filter((s) => !currentTags.includes(s))
            .map((s) => (
              <Chip key={s} label={s} selected={false} onPress={() => addTag(s)} />
            ))}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  body: {
    ...font.prose,
    color: colors.text,
    minHeight: 180,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
  },
  field: {
    ...font.body,
    color: colors.text,
    minHeight: minTouch,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
  },
  switchRow: { minHeight: minTouch, flexDirection: 'row', alignItems: 'center', gap: space.md },
  error: { ...font.body, color: colors.accent },
});
