import type { SQLiteDatabase } from 'expo-sqlite';

export type MigrationDb = Pick<SQLiteDatabase, 'execAsync' | 'getFirstAsync' | 'withTransactionAsync'>;

// Append only. Never edit or remove a shipped migration: index + 1 is the schema version.
export const migrations: string[] = [
  `
  CREATE TABLE dreams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    dream_date TEXT NOT NULL, -- YYYY-MM-DD of the night the dream happened
    title TEXT,
    body TEXT,
    audio_uri TEXT,
    is_lucid INTEGER NOT NULL DEFAULT 0 CHECK (is_lucid IN (0, 1)),
    clarity INTEGER CHECK (clarity BETWEEN 1 AND 5),
    mood TEXT
  );
  CREATE INDEX idx_dreams_dream_date ON dreams (dream_date);

  CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE dream_tags (
    dream_id INTEGER NOT NULL REFERENCES dreams (id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
    PRIMARY KEY (dream_id, tag_id)
  );
  CREATE INDEX idx_dream_tags_tag_id ON dream_tags (tag_id);

  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE reality_check_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheduled_at TEXT NOT NULL,
    opened_at TEXT
  );
  `,
];

export async function migrate(db: MigrationDb, list: string[] = migrations): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  if (from > list.length) {
    throw new Error(`Database schema v${from} is newer than this app (v${list.length}).`);
  }
  for (let v = from; v < list.length; v++) {
    // user_version is set inside the transaction, so a failed migration rolls back completely.
    await db.withTransactionAsync(async () => {
      await db.execAsync(list[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
