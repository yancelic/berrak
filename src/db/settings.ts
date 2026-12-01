import type { SQLiteDatabase } from 'expo-sqlite';

import type { Lang } from '@/lib/i18n';

export type Settings = {
  lang: Lang | null; // null: follow the device
  rcEnabled: boolean;
  rcStart: string; // HH:MM
  rcEnd: string; // HH:MM, after rcStart on the same day
  rcCount: number; // reality checks per day
  bedtime: string; // HH:MM
  wbtbEnabled: boolean;
  wbtbHours: number; // 4.5–6
  intention: string; // empty: show the default intention text
  onboarded: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  lang: null,
  rcEnabled: true,
  rcStart: '09:00',
  rcEnd: '22:00',
  rcCount: 6,
  bedtime: '23:30',
  wbtbEnabled: false,
  wbtbHours: 5,
  intention: '',
  onboarded: false,
};

type Db = Pick<SQLiteDatabase, 'getAllAsync' | 'runAsync'>;

/** Stored values are JSON; unknown keys are ignored and a malformed value falls back to its default. */
export async function loadSettings(db: Db): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings', []);
  const settings: Settings = { ...DEFAULT_SETTINGS };
  for (const { key, value } of rows) {
    if (!(key in DEFAULT_SETTINGS)) continue;
    try {
      const parsed: unknown = JSON.parse(value);
      const fallback = DEFAULT_SETTINGS[key as keyof Settings];
      if (fallback === null || typeof parsed === typeof fallback) (settings as Record<string, unknown>)[key] = parsed;
    } catch {
      // keep the default
    }
  }
  return settings;
}

export async function saveSetting<K extends keyof Settings>(db: Db, key: K, value: Settings[K]): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, JSON.stringify(value)],
  );
}
