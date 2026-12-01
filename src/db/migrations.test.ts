import { DatabaseSync } from 'node:sqlite';

import { migrate, migrations, type MigrationDb } from './migrations';

// Runs the real SQL against Node's built-in SQLite through the same async surface expo-sqlite exposes.
function openDb() {
  const raw = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => void raw.exec(sql),
    getFirstAsync: async (sql: string) => raw.prepare(sql).get() ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  } as unknown as MigrationDb;
  const version = () => (raw.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  return { raw, db, version };
}

describe('migrate', () => {
  it('creates the schema from scratch', async () => {
    const { raw, db, version } = openDb();
    await migrate(db);
    expect(version()).toBe(migrations.length);
    const tables = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((r) => (r as { name: string }).name);
    expect(tables).toEqual(['dream_tags', 'dreams', 'reality_check_log', 'settings', 'tags']);
  });

  it('is a no-op when already up to date and keeps data', async () => {
    const { raw, db, version } = openDb();
    await migrate(db);
    raw.exec("INSERT INTO dreams (dream_date, body) VALUES ('2026-12-01', 'x')");
    await migrate(db);
    expect(version()).toBe(migrations.length);
    expect(raw.prepare('SELECT COUNT(*) AS n FROM dreams').get()).toEqual({ n: 1 });
  });

  it('runs only the new migrations', async () => {
    const { raw, db, version } = openDb();
    await migrate(db, ['CREATE TABLE a (id INTEGER)']);
    await migrate(db, ['CREATE TABLE a (id INTEGER)', 'CREATE TABLE b (id INTEGER)']);
    expect(version()).toBe(2);
    expect(raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name IN ('a', 'b')").get()).toEqual({ n: 2 });
  });

  it('rolls back a failing migration and keeps the old version', async () => {
    const { raw, db, version } = openDb();
    await expect(migrate(db, ['CREATE TABLE a (id INTEGER); NOT SQL'])).rejects.toThrow();
    expect(version()).toBe(0);
    expect(raw.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'a'").get()).toEqual({ n: 0 });
  });

  it('refuses a database from a newer app version', async () => {
    const { raw, db } = openDb();
    raw.exec('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toThrow('newer than this app');
  });

  it('cascades tag links when a dream is deleted', async () => {
    const { raw, db } = openDb();
    await migrate(db);
    raw.exec(`
      INSERT INTO dreams (id, dream_date) VALUES (1, '2026-12-01');
      INSERT INTO tags (id, name) VALUES (1, 'uçmak');
      INSERT INTO dream_tags (dream_id, tag_id) VALUES (1, 1);
      DELETE FROM dreams WHERE id = 1;
    `);
    expect(raw.prepare('SELECT COUNT(*) AS n FROM dream_tags').get()).toEqual({ n: 0 });
  });
});
