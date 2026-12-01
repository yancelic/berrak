import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { loadSettings, saveSetting, type Settings } from '@/db/settings';
import { deviceLang, setLang } from '@/lib/i18n';

type Update = <K extends keyof Settings>(key: K, value: Settings[K]) => void;

const SettingsContext = createContext<{ settings: Settings; update: Update } | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    loadSettings(db).then(setSettings);
  }, [db]);

  if (!settings) return null;
  // Set before children render so every t() call in this pass uses the chosen language.
  setLang(settings.lang ?? deviceLang());

  const update: Update = (key, value) => {
    setSettings((s) => (s ? { ...s, [key]: value } : s));
    saveSetting(db, key, value).catch(() => console.warn(`Saving setting ${key} failed`));
  };

  return <SettingsContext.Provider value={{ settings, update }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
