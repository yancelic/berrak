import { planWbtb } from '@/features/wbtb/wbtb';

import { pickPrompt, planRealityChecks, RC_PROMPT_COUNT } from './schedule';

process.env.TZ = 'Europe/Berlin';

const fixed = (v: number) => () => v;
const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m);
const hm = (date: Date) => `${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

describe('planRealityChecks', () => {
  const window = { start: '09:00', end: '21:00', count: 6 };

  it('puts one check in each equal slot of the window', () => {
    const times = planRealityChecks(at(1, 6), window, fixed(0), 1);
    expect(times.map(hm)).toEqual(['1 9:00', '1 11:00', '1 13:00', '1 15:00', '1 17:00', '1 19:00']);
    const late = planRealityChecks(at(1, 6), window, fixed(0.999), 1);
    expect(late.every((t) => t < at(1, 21))).toBe(true);
  });

  it('skips times already past today and plans the following days', () => {
    const times = planRealityChecks(at(1, 14), window, fixed(0), 3);
    expect(times.map(hm).slice(0, 3)).toEqual(['1 15:00', '1 17:00', '1 19:00']);
    expect(times).toHaveLength(3 + 6 + 6);
  });

  it('stays under the iOS limit of 64 with the maximum settings plus WBTB', () => {
    const times = planRealityChecks(at(1, 0), { start: '05:00', end: '23:30', count: 12 }, Math.random);
    expect(times.length + 3).toBeLessThanOrEqual(64);
  });

  it('returns nothing for an empty or reversed window', () => {
    expect(planRealityChecks(at(1, 6), { ...window, end: '09:00' }, Math.random)).toEqual([]);
    expect(planRealityChecks(at(1, 6), { ...window, count: 0 }, Math.random)).toEqual([]);
  });

  it('keeps local clock times across the DST switch', () => {
    const times = planRealityChecks(new Date(2026, 2, 28, 22), window, fixed(0), 2);
    expect(times.map((t) => t.getHours())).toEqual([9, 11, 13, 15, 17, 19]);
  });
});

describe('pickPrompt', () => {
  it('covers 1..RC_PROMPT_COUNT', () => {
    expect(pickPrompt(fixed(0))).toBe(1);
    expect(pickPrompt(fixed(0.9999))).toBe(RC_PROMPT_COUNT);
  });
});

describe('planWbtb', () => {
  it('schedules bedtime plus hours, rolling past midnight', () => {
    expect(planWbtb(at(1, 21), '23:30', 5, 2).map(hm)).toEqual(['2 4:30', '3 4:30']);
  });

  it("still finds tonight's alarm after midnight", () => {
    expect(planWbtb(at(2, 2), '23:30', 5, 1).map(hm)).toEqual(['2 4:30']);
  });

  it('skips an alarm that has passed', () => {
    expect(planWbtb(at(2, 5), '23:30', 5, 1).map(hm)).toEqual(['3 4:30']);
  });

  it('handles half hours and an early bedtime', () => {
    expect(planWbtb(at(1, 12), '21:45', 4.5, 1).map(hm)).toEqual(['2 2:15']);
  });
});
