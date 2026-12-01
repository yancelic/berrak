import { getLocales } from 'expo-localization';

import en from '@/i18n/en.json';
import tr from '@/i18n/tr.json';

export type Lang = 'tr' | 'en';
type Dict = { [key: string]: string | Dict };
type Params = Record<string, string | number>;

const dicts: Record<Lang, Dict> = { tr, en };

export function deviceLang(): Lang {
  return getLocales()[0]?.languageCode === 'en' ? 'en' : 'tr';
}

// shortcut: changing the language does not re-render mounted screens; add a context when the settings screen lands.
let current: Lang = deviceLang();

export function setLang(lang: Lang) {
  current = lang;
}

export function getLang(): Lang {
  return current;
}

function lookup(dict: Dict, key: string, count: unknown): string | undefined {
  let node: string | Dict | undefined = dict;
  for (const part of key.split('.')) {
    node = typeof node === 'object' ? node[part] : undefined;
  }
  // Plural forms: Turkish and English both only need one/other.
  if (typeof node === 'object' && typeof count === 'number') {
    node = node[count === 1 ? 'one' : 'other'];
  }
  return typeof node === 'string' ? node : undefined;
}

export function t(key: string, params: Params = {}, lang: Lang = current): string {
  const text = lookup(dicts[lang], key, params.count) ?? lookup(dicts.tr, key, params.count) ?? key;
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
