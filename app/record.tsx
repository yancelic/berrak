import { router, usePreventRemove } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { insertDream } from '@/db/dreams';
import { ClarityPicker } from '@/features/journal/clarity-picker';
import { dreamDateFor } from '@/features/journal/dream-date';
import { t } from '@/lib/i18n';
import { colors, font, minTouch, radius, space } from '@/lib/theme';

export default function Record() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [body, setBody] = useState('');
  const [isLucid, setIsLucid] = useState(false);
  const [clarity, setClarity] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<'emptyBody' | 'saveFailed' | null>(null);

  // A half-asleep swipe must not throw a dream away.
  const allowLeave = usePreventRemove(body.trim() !== '' && !saving, ({ repeat }) => {
    Alert.alert(t('record.discardTitle'), undefined, [
      { text: t('record.discardKeep'), style: 'cancel' },
      { text: t('record.discardConfirm'), style: 'destructive', onPress: repeat },
    ]);
  });

  async function save() {
    if (saving) return;
    if (!body.trim()) return setError('emptyBody');
    setSaving(true);
    try {
      await insertDream(db, { dreamDate: dreamDateFor(new Date()), body, isLucid, clarity });
      allowLeave();
      router.dismissTo({ pathname: '/', params: { saved: '1' } });
    } catch {
      setSaving(false);
      setError('saveFailed');
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.md }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Pressable accessibilityRole="button" style={styles.cancel} onPress={() => router.back()}>
        <Text style={styles.cancelLabel}>{t('record.cancel')}</Text>
      </Pressable>

      <TextInput
        style={styles.input}
        value={body}
        onChangeText={(text) => {
          setBody(text);
          setError(null);
        }}
        placeholder={t('record.placeholder')}
        placeholderTextColor={colors.textMuted}
        multiline
        autoFocus
        textAlignVertical="top"
        selectionColor={colors.accent}
      />

      <View style={styles.controls}>
        <View style={styles.row}>
          <Text style={styles.label}>{t('record.lucid')}</Text>
          <Switch
            value={isLucid}
            onValueChange={setIsLucid}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.text}
            accessibilityLabel={t('record.lucid')}
          />
        </View>

        <Text style={styles.label}>{t('record.clarity')}</Text>
        <ClarityPicker value={clarity} onChange={setClarity} />

        {error && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {t(`record.${error}`)}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: saving }}
          style={({ pressed }) => [styles.save, pressed && styles.pressed]}
          onPress={save}
        >
          <Text style={styles.saveLabel}>{t('record.save')}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space.lg },
  cancel: { minHeight: minTouch, alignSelf: 'flex-start', justifyContent: 'center' },
  cancelLabel: { ...font.body, color: colors.textMuted },
  input: { flex: 1, ...font.body, fontSize: 18, lineHeight: 28, color: colors.text, paddingVertical: space.sm },
  controls: { gap: space.sm, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border },
  row: { minHeight: minTouch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { ...font.body, color: colors.text },
  error: { ...font.body, color: colors.accent },
  save: {
    minHeight: minTouch,
    marginTop: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  saveLabel: { ...font.button, color: colors.onAccent },
});
