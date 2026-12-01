import { router } from 'expo-router';
import { Text } from 'react-native';

import { useSettings } from '@/features/settings/settings-context';
import { t } from '@/lib/i18n';
import { colors, font } from '@/lib/theme';
import { Button, Screen, styles as ui } from '@/lib/ui';

/** Shown after the WBTB alarm: a short MILD routine before going back to sleep. */
export default function Mild() {
  const { settings } = useSettings();
  return (
    <Screen title={t('mild.title')} footer={<Button label={t('mild.done')} onPress={() => router.dismissTo('/')} />}>
      <Text style={ui.text}>{t('mild.step1')}</Text>
      <Text style={ui.text}>{t('mild.step2')}</Text>
      <Text style={{ ...font.title, color: colors.accent }}>{settings.intention || t('intention.default')}</Text>
      <Text style={ui.text}>{t('mild.step3')}</Text>
    </Screen>
  );
}
