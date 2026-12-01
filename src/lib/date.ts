/** Calendar day arithmetic on YYYY-MM-DD strings, done in UTC so DST never shifts the day. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "HH:MM" → minutes after midnight. */
export function parseHm(hm: string): number {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
}

/** Minutes after midnight (wraps around the day) → "HH:MM". */
export function formatHm(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** The local date `now` falls on, with the time set to `minutes` after midnight, `dayOffset` days away. */
export function atMinutes(now: Date, minutes: number, dayOffset = 0): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 0, minutes);
}

/** Evening and night show the bedtime view of the home screen; the rest of the day shows the morning view. */
export function isNight(now: Date): boolean {
  const h = now.getHours();
  return h >= 20 || h < 4;
}

/** "2026-12-01" → "1 Aralık Salı" in the given language. */
export function formatNight(date: string, lang: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });
}
