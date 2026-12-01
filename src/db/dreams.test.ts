import { deleteDream, filterDreams, getDream, insertDream, listDreams, normalizeTags, updateDream, type DreamInput } from './dreams';
import { migrate } from './migrations';
import { openTestDb } from './test-db';

async function setup() {
  const t = openTestDb();
  await migrate(t.db);
  return t;
}

const input: DreamInput = {
  dreamDate: '2026-12-01',
  title: '  Eski ev ',
  body: '  Uçuyordum.  ',
  audioUri: null,
  isLucid: true,
  clarity: 4,
  mood: 'calm',
  tags: ['Uçmak', ' eski ev', 'uçmak', ''],
};

describe('insertDream / getDream', () => {
  it('stores trimmed fields and normalized tags', async () => {
    const { db } = await setup();
    const id = await insertDream(db, input);
    expect(await getDream(db, id)).toMatchObject({
      dreamDate: '2026-12-01',
      title: 'Eski ev',
      body: 'Uçuyordum.',
      audioUri: null,
      isLucid: true,
      clarity: 4,
      mood: 'calm',
      tags: ['eski ev', 'uçmak'],
    });
  });

  it('accepts a recording without text', async () => {
    const { db } = await setup();
    const id = await insertDream(db, { ...input, body: ' ', audioUri: 'file:///a.m4a' });
    expect((await getDream(db, id))?.body).toBe('');
  });

  it('rejects a dream with neither text nor recording, writing nothing', async () => {
    const { raw, db } = await setup();
    await expect(insertDream(db, { ...input, body: '  \n ' })).rejects.toThrow('needs text');
    expect(raw.prepare('SELECT COUNT(*) AS n FROM dreams').get()).toEqual({ n: 0 });
  });

  it.each([0, 6])('rejects clarity %i', async (clarity) => {
    const { db } = await setup();
    await expect(insertDream(db, { ...input, clarity })).rejects.toThrow(/CHECK/);
  });
});

describe('updateDream', () => {
  it('replaces fields and tags, dropping tags nothing uses', async () => {
    const { raw, db } = await setup();
    const id = await insertDream(db, input);
    await updateDream(db, id, { ...input, title: '', isLucid: false, mood: null, tags: ['deniz'] });
    expect(await getDream(db, id)).toMatchObject({ title: '', isLucid: false, mood: null, tags: ['deniz'] });
    expect(raw.prepare('SELECT name FROM tags').all()).toEqual([{ name: 'deniz' }]);
  });
});

describe('deleteDream', () => {
  it('removes the dream and its tags and returns the audio uri', async () => {
    const { raw, db } = await setup();
    const id = await insertDream(db, { ...input, audioUri: 'file:///a.m4a' });
    expect(await deleteDream(db, id)).toBe('file:///a.m4a');
    expect(await getDream(db, id)).toBeNull();
    expect(raw.prepare('SELECT COUNT(*) AS n FROM tags').get()).toEqual({ n: 0 });
  });
});

describe('listDreams / filterDreams', () => {
  it('lists newest night first and filters by text and tag', async () => {
    const { db } = await setup();
    await insertDream(db, { ...input, dreamDate: '2026-11-30', title: 'Deniz', body: 'Mavi su', tags: ['deniz'] });
    await insertDream(db, input);
    const all = await listDreams(db);
    expect(all.map((d) => d.dreamDate)).toEqual(['2026-12-01', '2026-11-30']);
    expect(filterDreams(all, 'UÇUYOR', null).map((d) => d.title)).toEqual(['Eski ev']);
    expect(filterDreams(all, 'MAVİ', null).map((d) => d.title)).toEqual(['Deniz']);
    expect(filterDreams(all, '', 'deniz').map((d) => d.title)).toEqual(['Deniz']);
    expect(filterDreams(all, '', null)).toHaveLength(2);
  });
});

describe('normalizeTags', () => {
  it('lower-cases with Turkish rules', () => {
    expect(normalizeTags(['IŞIK', 'İstanbul'])).toEqual(['ışık', 'istanbul']);
  });
});
