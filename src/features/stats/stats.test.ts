import { lastNights, streak, summary, topTags } from './stats';

const d = (dreamDate: string, isLucid = false, tags: string[] = []) => ({ dreamDate, isLucid, tags });

describe('streak', () => {
  it('counts consecutive nights ending tonight', () => {
    expect(streak([d('2026-12-01'), d('2026-11-30'), d('2026-11-29'), d('2026-11-27')], '2026-12-01')).toBe(3);
  });

  it('keeps the streak in the morning before tonight is recorded', () => {
    expect(streak([d('2026-11-30'), d('2026-11-29')], '2026-12-01')).toBe(2);
  });

  it('is zero after a missed night', () => {
    expect(streak([d('2026-11-29')], '2026-12-01')).toBe(0);
    expect(streak([], '2026-12-01')).toBe(0);
  });

  it('counts a night with several dreams once and crosses month ends', () => {
    expect(streak([d('2026-12-01'), d('2026-12-01'), d('2026-11-30')], '2026-12-01')).toBe(2);
  });
});

describe('lastNights', () => {
  it('returns n nights oldest first with recorded and lucid marks', () => {
    expect(lastNights([d('2026-12-01', true), d('2026-11-30')], '2026-12-01', 3)).toEqual([
      { date: '2026-11-29', recorded: false, lucid: false },
      { date: '2026-11-30', recorded: true, lucid: false },
      { date: '2026-12-01', recorded: true, lucid: true },
    ]);
  });
});

describe('summary', () => {
  it('counts only the nights inside the range, inclusive', () => {
    const dreams = [d('2026-12-01', true), d('2026-12-01'), d('2026-11-25'), d('2026-11-24', true)];
    expect(summary(dreams, '2026-12-01', 7)).toEqual({ dreams: 3, lucid: 1, nights: 2 });
  });
});

describe('topTags', () => {
  it('sorts by count then name', () => {
    const dreams = [d('a', false, ['uçmak', 'ev']), d('b', false, ['uçmak']), d('c', false, ['deniz'])];
    expect(topTags(dreams, 2)).toEqual([
      { tag: 'uçmak', count: 2 },
      { tag: 'deniz', count: 1 },
    ]);
  });
});
