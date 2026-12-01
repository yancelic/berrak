import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSettings } from '@/features/settings/settings-context';
import { t } from '@/lib/i18n';
import { requestNotificationPermission } from '@/lib/notifications';
import { colors, font, space } from '@/lib/theme';
import { Button } from '@/lib/ui';

const PAGES = [1, 2, 3] as const;

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { update } = useSettings();
  const [page, setPage] = useState(0);
  const last = page === PAGES.length - 1;
  const n = PAGES[page];

  const finish = async (askPermission: boolean) => {
    if (askPermission) await requestNotificationPermission();
    update('onboarded', true);
    router.replace('/');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}>
      <Text style={styles.step}>
        {page + 1} / {PAGES.length}
      </Text>
      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          {t(`onboarding.title${n}`)}
        </Text>
        <Text style={styles.text}>{t(`onboarding.body${n}`)}</Text>
      </View>
      {last ? (
        <>
          <Button label={t('onboarding.allow')} onPress={() => finish(true)} />
          <Button label={t('onboarding.skip')} kind="quiet" onPress={() => finish(false)} />
        </>
      ) : (
        <Button label={t('onboarding.next')} onPress={() => setPage(page + 1)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space.lg, gap: space.sm },
  step: { ...font.caption, color: colors.textMuted },
  body: { flex: 1, justifyContent: 'center', gap: space.md },
  title: { ...font.title, color: colors.text },
  text: { ...font.prose, color: colors.text },
});
