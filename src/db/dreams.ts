import type { SQLiteDatabase } from 'expo-sqlite';

export type NewDream = {
  dreamDate: string; // YYYY-MM-DD, see dreamDateFor
  body: string;
  isLucid: boolean;
  clarity: number | null; // 1–5, enforced by the table's CHECK constraint
};

export async function insertDream(db: Pick<SQLiteDatabase, 'runAsync'>, dream: NewDream): Promise<number> {
  const body = dream.body.trim();
  // No dream text in the message: errors may end up in logs.
  if (!body) throw new Error('insertDream: body is empty');
  const result = await db.runAsync(
    'INSERT INTO dreams (dream_date, body, is_lucid, clarity) VALUES (?, ?, ?, ?)',
    [dream.dreamDate, body, dream.isLucid ? 1 : 0, dream.clarity],
  );
  return result.lastInsertRowId;
}
