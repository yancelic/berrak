import type { SQLiteDatabase } from 'expo-sqlite';

type Db = Pick<SQLiteDatabase, 'runAsync' | 'getAllAsync' | 'getFirstAsync' | 'withTransactionAsync'>;

export const MOODS = ['calm', 'happy', 'neutral', 'anxious', 'scared'] as const;
export type Mood = (typeof MOODS)[number];

export type DreamInput = {
  dreamDate: string; // YYYY-MM-DD, see dreamDateFor
  title: string;
  body: string;
  audioUri: string | null;
  isLucid: boolean;
  clarity: number | null; // 1–5, enforced by the table's CHECK constraint
  mood: Mood | null;
  tags: string[];
};

export type Dream = DreamInput & { id: number; createdAt: string };

type Row = {
  id: number;
  created_at: string;
  dream_date: string;
  title: string | null;
  body: string | null;
  audio_uri: string | null;
  is_lucid: number;
  clarity: number | null;
  mood: Mood | null;
  tags: string;
};

const SELECT = `
  SELECT d.*, (
    SELECT json_group_array(t.name) FROM dream_tags dt JOIN tags t ON t.id = dt.tag_id WHERE dt.dream_id = d.id
  ) AS tags
  FROM dreams d`;

const fromRow = (r: Row): Dream => ({
  id: r.id,
  createdAt: r.created_at,
  dreamDate: r.dream_date,
  title: r.title ?? '',
  body: r.body ?? '',
  audioUri: r.audio_uri,
  isLucid: r.is_lucid === 1,
  clarity: r.clarity,
  mood: r.mood,
  tags: (JSON.parse(r.tags) as string[]).sort(),
});

/** Tags are typed as free text: trimmed, lower-cased (Turkish rules), no duplicates, no empties. */
export function normalizeTags(tags: string[]): string[] {
  return [...new Set(tags.map((t) => t.trim().toLocaleLowerCase('tr')).filter(Boolean))];
}

function clean(input: DreamInput) {
  const title = input.title.trim();
  const body = input.body.trim();
  // No dream text in error messages: errors may end up in logs.
  if (!body && !input.audioUri) throw new Error('dream: needs text or a recording');
  return [input.dreamDate, title || null, body || null, input.audioUri, input.isLucid ? 1 : 0, input.clarity, input.mood];
}

async function setTags(db: Db, dreamId: number, tags: string[]) {
  await db.runAsync('DELETE FROM dream_tags WHERE dream_id = ?', [dreamId]);
  for (const name of normalizeTags(tags)) {
    await db.runAsync('INSERT OR IGNORE INTO tags (name) VALUES (?)', [name]);
    await db.runAsync(
      'INSERT INTO dream_tags (dream_id, tag_id) SELECT ?, id FROM tags WHERE name = ?',
      [dreamId, name],
    );
  }
  // Tags no dream uses any more would only clutter suggestions.
  await db.runAsync('DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM dream_tags)', []);
}

export async function insertDream(db: Db, input: DreamInput): Promise<number> {
  const values = clean(input);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO dreams (dream_date, title, body, audio_uri, is_lucid, clarity, mood) VALUES (?, ?, ?, ?, ?, ?, ?)',
      values,
    );
    id = r.lastInsertRowId;
    await setTags(db, id, input.tags);
  });
  return id;
}

export async function updateDream(db: Db, id: number, input: DreamInput): Promise<void> {
  const values = clean(input);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE dreams SET dream_date = ?, title = ?, body = ?, audio_uri = ?, is_lucid = ?, clarity = ?, mood = ? WHERE id = ?',
      [...values, id],
    );
    await setTags(db, id, input.tags);
  });
}

/** Deletes the row and returns its audio file uri, so the caller can delete the file too. */
export async function deleteDream(db: Db, id: number): Promise<string | null> {
  let audioUri: string | null = null;
  await db.withTransactionAsync(async () => {
    const row = await db.getFirstAsync<{ audio_uri: string | null }>('SELECT audio_uri FROM dreams WHERE id = ?', [id]);
    audioUri = row?.audio_uri ?? null;
    await db.runAsync('DELETE FROM dreams WHERE id = ?', [id]);
    await db.runAsync('DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM dream_tags)', []);
  });
  return audioUri;
}

export async function getDream(db: Db, id: number): Promise<Dream | null> {
  const row = await db.getFirstAsync<Row>(`${SELECT} WHERE d.id = ?`, [id]);
  return row ? fromRow(row) : null;
}

/** Newest night first. */
export async function listDreams(db: Db): Promise<Dream[]> {
  const rows = await db.getAllAsync<Row>(`${SELECT} ORDER BY d.dream_date DESC, d.created_at DESC, d.id DESC`, []);
  return rows.map(fromRow);
}

// shortcut: search filters in memory, fine for a personal journal of a few thousand entries; move to SQL (FTS) beyond that.
export function filterDreams(dreams: Dream[], query: string, tag: string | null): Dream[] {
  const q = query.trim().toLocaleLowerCase('tr');
  return dreams.filter(
    (d) =>
      (!tag || d.tags.includes(tag)) &&
      (!q || `${d.title}\n${d.body}\n${d.tags.join(' ')}`.toLocaleLowerCase('tr').includes(q)),
  );
}
