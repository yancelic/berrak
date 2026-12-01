import { addDays, atMinutes, formatHm, isNight, parseHm } from './date';

process.env.TZ = 'Europe/Berlin';

describe('date helpers', () => {
  it('adds days across month, year and DST boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-03-29', -1)).toBe('2026-03-28');
    expect(addDays('2026-12-01', -29)).toBe('2026-11-02');
  });

  it('parses and formats HH:MM', () => {
    expect(parseHm('09:30')).toBe(570);
    expect(formatHm(570)).toBe('09:30');
    expect(formatHm(1440 + 30)).toBe('00:30');
    expect(formatHm(-30)).toBe('23:30');
  });

  it('builds a local time with minutes past 24h rolling into the next day', () => {
    const now = new Date(2026, 11, 31, 22, 0);
    expect(atMinutes(now, 23 * 60 + 30 + 5 * 60).toString()).toBe(new Date(2027, 0, 1, 4, 30).toString());
  });

  it('knows when it is night', () => {
    expect(isNight(new Date(2026, 11, 1, 19, 59))).toBe(false);
    expect(isNight(new Date(2026, 11, 1, 20, 0))).toBe(true);
    expect(isNight(new Date(2026, 11, 2, 3, 59))).toBe(true);
    expect(isNight(new Date(2026, 11, 2, 4, 0))).toBe(false);
  });
});
