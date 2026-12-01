import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Text, TextInput } from 'react-native';

import { listDreams } from '@/db/dreams';
import { dreamDateFor } from '@/features/journal/dream-date';
import { useSettings } from '@/features/settings/settings-context';
import { topTags } from '@/features/stats/stats';
import { addDays } from '@/lib/date';
import { t } from '@/lib/i18n';
import { colors, font, radius, space } from '@/lib/theme';
import { Button, Screen, SectionLabel, styles as ui } from '@/lib/ui';

export default function Intention() {
  const db = useSQLiteContext();
  const { settings, update } = useSettings();
  const [text, setText] = useState(settings.intention || t('intention.default'));
  const [signs, setSigns] = useState<string[]>([]);

  useEffect(() => {
    const from = addDays(dreamDateFor(new Date()), -29);
    listDreams(db).then((all) => setSigns(topTags(all.filter((d) => d.dreamDate >= from), 5).map((x) => x.tag)));
  }, [db]);

  const save = () => {
    // Saving the default text unchanged keeps following the language setting.
    update('intention', text.trim() === t('intention.default') ? '' : text.trim());
    router.back();
  };

  return (
    <Screen title={t('intention.title')} footer={<Button label={t('intention.save')} onPress={save} />}>
      <SectionLabel>{t('intention.label')}</SectionLabel>
      <TextInput
        style={{ ...font.prose, color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md }}
        value={text}
        onChangeText={setText}
        multiline
        selectionColor={colors.accent}
      />
      <SectionLabel>{t('intention.signs')}</SectionLabel>
      <Text style={signs.length ? ui.text : ui.textMuted}>{signs.length ? signs.join(', ') : t('intention.noSigns')}</Text>
    </Screen>
  );
}
