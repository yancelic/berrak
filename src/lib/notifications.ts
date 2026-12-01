import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { Settings } from '@/db/settings';
import { pickPrompt, PLAN_DAYS, planRealityChecks } from '@/features/reality-check/schedule';
import { planWbtb } from '@/features/wbtb/wbtb';

import { t } from './i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type NotificationKind = 'rc' | 'wbtb';

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Replaces every pending notification with a fresh plan from the settings.
 * Called on launch, on every return to the foreground and after a settings change.
 */
export async function syncNotifications(s: Settings): Promise<void> {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('rc', {
      name: t('rc.title'),
      importance: AndroidImportance.HIGH,
    });
    await Notifications.setNotificationChannelAsync('wbtb', {
      name: 'WBTB',
      importance: AndroidImportance.MAX,
    });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();

  const now = new Date();
  const jobs: Promise<string>[] = [];
  if (s.rcEnabled) {
    for (const date of planRealityChecks(now, { start: s.rcStart, end: s.rcEnd, count: s.rcCount }, Math.random)) {
      jobs.push(
        Notifications.scheduleNotificationAsync({
          content: {
            title: t('rc.title'),
            body: t(`rc.prompts.${pickPrompt(Math.random)}`),
            data: { kind: 'rc', at: date.toISOString() },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'rc' },
        }),
      );
    }
  }
  if (s.wbtbEnabled) {
    for (const date of planWbtb(now, s.bedtime, s.wbtbHours, PLAN_DAYS)) {
      jobs.push(
        Notifications.scheduleNotificationAsync({
          content: { title: t('wbtb.notifTitle'), body: t('wbtb.notifBody'), data: { kind: 'wbtb' } },
          // alarmClock is exact on Android 12+ when the exact alarm permission is granted, best effort otherwise.
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'wbtb', delivery: 'alarmClock' },
        }),
      );
    }
  }
  await Promise.all(jobs);
}
