import { migrate } from './migrations';
import { DEFAULT_SETTINGS, loadSettings, saveSetting } from './settings';
import { openTestDb } from './test-db';

async function setup() {
  const t = openTestDb();
  await migrate(t.db);
  return t;
}

describe('settings', () => {
  it('returns defaults on an empty database', async () => {
    const { db } = await setup();
    expect(await loadSettings(db)).toEqual(DEFAULT_SETTINGS);
  });

  it('saves, overwrites and reloads values', async () => {
    const { db } = await setup();
    await saveSetting(db, 'rcCount', 8);
    await saveSetting(db, 'rcCount', 10);
    await saveSetting(db, 'lang', 'en');
    await saveSetting(db, 'onboarded', true);
    expect(await loadSettings(db)).toEqual({ ...DEFAULT_SETTINGS, rcCount: 10, lang: 'en', onboarded: true });
  });

  it('ignores unknown keys and malformed values', async () => {
    const { raw, db } = await setup();
    raw.exec(`INSERT INTO settings (key, value) VALUES ('old', '1'), ('rcCount', 'nope'), ('bedtime', '5')`);
    expect(await loadSettings(db)).toEqual(DEFAULT_SETTINGS);
  });
});
