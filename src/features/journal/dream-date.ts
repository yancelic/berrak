// Before this hour a dream belongs to the night that started the previous evening.
export const NIGHT_CUTOFF_HOUR = 12;

const pad = (n: number) => String(n).padStart(2, '0');

/** The night (as local YYYY-MM-DD of its evening) a dream recorded at `now` belongs to. */
export function dreamDateFor(now: Date): string {
  const back = now.getHours() < NIGHT_CUTOFF_HOUR ? 1 : 0;
  // Calendar math in local time; the Date constructor rolls over months and years.
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
