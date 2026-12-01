import * as Notifications from 'expo-notifications';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { listDreams } from '@/db/dreams';
import { shareExport } from '@/features/settings/export';
import { useSettings } from '@/features/settings/settings-context';
import { Stepper } from '@/features/settings/stepper';
import { formatHm, parseHm } from '@/lib/date';
import { requestNotificationPermission } from '@/lib/notifications';
import { t } from '@/lib/i18n';
import { colors, font, minTouch, space } from '@/lib/theme';
import { Button, Chip, Screen, SectionLabel, styles as ui } from '@/lib/ui';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const { settings: s, update } = useSettings();
  const [notifGranted, setNotifGranted] = useState(true);
  const [exportFailed, setExportFailed] = useState(false);

  useEffect(() => {
    Notifications.getPermissionsAsync().then((p) => setNotifGranted(p.granted));
  }, []);

  const start = parseHm(s.rcStart);
  const end = parseHm(s.rcEnd);
  // Reality checks stay inside one day, at least an hour wide.
  const setStart = (m: number) => update('rcStart', formatHm(clamp(m, 5 * 60, end - 60)));
  const setEnd = (m: number) => update('rcEnd', formatHm(clamp(m, start + 60, 23 * 60 + 30)));

  // Ask for notification permission when a reminder is switched on, before the plan is rebuilt.
  async function toggleReminder(key: 'rcEnabled' | 'wbtbEnabled', on: boolean) {
    if (on) setNotifGranted(await requestNotificationPermission());
    update(key, on);
  }

  async function exportAll() {
    setExportFailed(false);
    try {
      await shareExport(await listDreams(db));
    } catch {
      setExportFailed(true);
    }
  }

  return (
    <Screen title={t('settings.title')}>
      <SectionLabel>{t('settings.language')}</SectionLabel>
      <View style={ui.row}>
        <Chip label={t('settings.langDevice')} selected={s.lang === null} onPress={() => update('lang', null)} />
        <Chip label="Türkçe" selected={s.lang === 'tr'} onPress={() => update('lang', 'tr')} />
        <Chip label="English" selected={s.lang === 'en'} onPress={() => update('lang', 'en')} />
      </View>

      {!notifGranted && (s.rcEnabled || s.wbtbEnabled) && <Text style={styles.note}>{t('settings.permissionOff')}</Text>}

      <SectionLabel>{t('settings.rc')}</SectionLabel>
      <Toggle label={t('settings.rcEnabled')} value={s.rcEnabled} onChange={(v) => toggleReminder('rcEnabled', v)} />
      {s.rcEnabled && (
        <>
          <Stepper label={t('settings.rcFrom')} value={s.rcStart} onMinus={() => setStart(start - 30)} onPlus={() => setStart(start + 30)} />
          <Stepper label={t('settings.rcTo')} value={s.rcEnd} onMinus={() => setEnd(end - 30)} onPlus={() => setEnd(end + 30)} />
          <Stepper
            label={t('settings.rcCount')}
            value={String(s.rcCount)}
            onMinus={() => update('rcCount', clamp(s.rcCount - 1, 1, 12))}
            onPlus={() => update('rcCount', clamp(s.rcCount + 1, 1, 12))}
          />
        </>
      )}

      <SectionLabel>{t('settings.sleep')}</SectionLabel>
      <Stepper
        label={t('settings.bedtime')}
        value={s.bedtime}
        onMinus={() => update('bedtime', formatHm(parseHm(s.bedtime) - 15))}
        onPlus={() => update('bedtime', formatHm(parseHm(s.bedtime) + 15))}
      />
      <Toggle label={t('settings.wbtbEnabled')} value={s.wbtbEnabled} onChange={(v) => toggleReminder('wbtbEnabled', v)} />
      {s.wbtbEnabled && (
        <Stepper
          label={t('settings.wbtbHours')}
          value={t('settings.wbtbHoursValue', { hours: s.wbtbHours.toLocaleString(s.lang ?? undefined) })}
          onMinus={() => update('wbtbHours', clamp(s.wbtbHours - 0.5, 4.5, 6))}
          onPlus={() => update('wbtbHours', clamp(s.wbtbHours + 0.5, 4.5, 6))}
        />
      )}
      <Text style={styles.note}>{t('settings.wbtbNote')}</Text>

      <SectionLabel>{t('settings.data')}</SectionLabel>
      <Button label={t('settings.export')} kind="secondary" onPress={exportAll} />
      <Text style={styles.note}>{t('settings.exportNote')}</Text>
      {exportFailed && <Text style={[styles.note, { color: colors.accent }]}>{t('settings.exportFailed')}</Text>}
    </Screen>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggle}>
      <Text style={[ui.text, { flex: 1 }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={colors.text}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', alignItems: 'center', minHeight: minTouch, gap: space.md },
  note: { ...font.caption, color: colors.textMuted },
});
