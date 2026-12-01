import { dreamDateFor } from './dream-date';

// A zone with daylight saving, so the DST cases below are real. Set before any Date is made.
process.env.TZ = 'Europe/Berlin';

const at = (y: number, m: number, d: number, h: number, min = 0) => new Date(y, m - 1, d, h, min);

describe('dreamDateFor', () => {
  it.each([
    ['morning belongs to the night before', at(2026, 12, 2, 6, 48), '2026-12-01'],
    ['just after midnight', at(2026, 12, 2, 0, 30), '2026-12-01'],
    ['last minute before the cutoff', at(2026, 12, 2, 11, 59), '2026-12-01'],
    ['the cutoff itself starts the new night', at(2026, 12, 2, 12, 0), '2026-12-02'],
    ['late evening', at(2026, 12, 2, 23, 30), '2026-12-02'],
    ['first of the month', at(2026, 12, 1, 7, 0), '2026-11-30'],
    ['new year morning', at(2027, 1, 1, 7, 0), '2026-12-31'],
    ['leap day', at(2028, 3, 1, 7, 0), '2028-02-29'],
    ['morning after the spring DST switch', at(2026, 3, 29, 7, 0), '2026-03-28'],
    ['morning after the autumn DST switch', at(2026, 10, 25, 7, 0), '2026-10-24'],
  ])('%s', (_name, now, expected) => {
    expect(dreamDateFor(now)).toBe(expected);
  });
});
