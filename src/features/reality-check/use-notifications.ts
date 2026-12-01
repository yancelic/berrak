import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import type { Settings } from '@/db/settings';
import { syncNotifications } from '@/lib/notifications';

/** Keeps the notification plan fresh and reacts when the user taps a notification. */
export function useNotifications(settings: Settings) {
  const db = useSQLiteContext();
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);
  const latest = useRef(settings);

  useEffect(() => {
    latest.current = settings;
    syncNotifications(settings).catch(() => console.warn('Scheduling notifications failed'));
  }, [settings]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncNotifications(latest.current).catch(() => console.warn('Scheduling notifications failed'));
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!response || handled.current === response.notification.request.identifier) return;
    handled.current = response.notification.request.identifier;
    const data = response.notification.request.content.data as { kind?: string; at?: string };
    if (data.kind === 'wbtb') router.push('/mild');
    if (data.kind === 'rc' && data.at) {
      db.runAsync('INSERT INTO reality_check_log (scheduled_at, opened_at) VALUES (?, ?)', [
        data.at,
        new Date().toISOString(),
      ]).catch(() => console.warn('Logging a reality check failed'));
    }
  }, [response, db]);
}
