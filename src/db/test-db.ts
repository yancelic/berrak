import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync } from 'node:sqlite';

// Test-only: Node's built-in SQLite behind the async methods of expo-sqlite that the app uses.
export function openTestDb() {
  const raw = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => void raw.exec(sql),
    getFirstAsync: async (sql: string, ...params: never[]) => raw.prepare(sql).get(...params.flat()) ?? null,
    getAllAsync: async (sql: string, ...params: never[]) => raw.prepare(sql).all(...params.flat()),
    runAsync: async (sql: string, ...params: never[]) => {
      const r = raw.prepare(sql).run(...params.flat());
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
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
  } as unknown as SQLiteDatabase;
  const version = () => (raw.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  return { raw, db, version };
}
