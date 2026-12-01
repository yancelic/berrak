import en from '@/i18n/en.json';
import tr from '@/i18n/tr.json';

import { t } from './i18n';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('t', () => {
  it('returns the string for the given language', () => {
    expect(t('home.record', {}, 'tr')).toBe('Rüyanı kaydet');
    expect(t('home.record', {}, 'en')).toBe('Record your dream');
  });

  it('picks the plural form and fills params', () => {
    expect(t('home.streak', { count: 1 }, 'en')).toBe('1 night in a row');
    expect(t('home.streak', { count: 4 }, 'en')).toBe('4 nights in a row');
    expect(t('home.streak', { count: 4 }, 'tr')).toBe('4 gecedir kayıt var');
  });

  it('falls back to the key when it is missing everywhere', () => {
    expect(t('nope.missing', {}, 'en')).toBe('nope.missing');
  });
});

describe('translation files', () => {
  it('have the same keys', () => {
    expect(keys(en).sort()).toEqual(keys(tr).sort());
  });
});
