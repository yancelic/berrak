import { insertDream } from './dreams';
import { migrate } from './migrations';
import { openTestDb } from './test-db';

async function setup() {
  const t = openTestDb();
  await migrate(t.db);
  return t;
}

const dream = { dreamDate: '2026-12-01', body: '  Uçuyordum.  ', isLucid: true, clarity: 4 };

describe('insertDream', () => {
  it('stores the dream with a trimmed body', async () => {
    const { raw, db } = await setup();
    const id = await insertDream(db, dream);
    expect(raw.prepare('SELECT dream_date, body, is_lucid, clarity FROM dreams WHERE id = ?').get(id)).toEqual({
      dream_date: '2026-12-01',
      body: 'Uçuyordum.',
      is_lucid: 1,
      clarity: 4,
    });
  });

  it('allows no clarity', async () => {
    const { raw, db } = await setup();
    const id = await insertDream(db, { ...dream, isLucid: false, clarity: null });
    expect(raw.prepare('SELECT is_lucid, clarity FROM dreams WHERE id = ?').get(id)).toEqual({
      is_lucid: 0,
      clarity: null,
    });
  });

  it('rejects an empty body without writing', async () => {
    const { raw, db } = await setup();
    await expect(insertDream(db, { ...dream, body: '  \n ' })).rejects.toThrow('empty');
    expect(raw.prepare('SELECT COUNT(*) AS n FROM dreams').get()).toEqual({ n: 0 });
  });

  it.each([0, 6])('rejects clarity %i', async (clarity) => {
    const { db } = await setup();
    await expect(insertDream(db, { ...dream, clarity })).rejects.toThrow(/CHECK/);
  });
});
