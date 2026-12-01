import type { Dream } from '@/db/dreams';
import { addDays } from '@/lib/date';

type DreamLike = Pick<Dream, 'dreamDate' | 'isLucid' | 'tags'>;

/**
 * Consecutive nights with at least one dream, ending at `night` (the current night).
 * If tonight has no entry yet, counting starts from the night before, so the morning
 * before recording does not show a broken streak.
 */
export function streak(dreams: DreamLike[], night: string): number {
  const nights = new Set(dreams.map((d) => d.dreamDate));
  let day = nights.has(night) ? night : addDays(night, -1);
  let count = 0;
  while (nights.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export type NightMark = { date: string; recorded: boolean; lucid: boolean };

/** The last `n` nights, oldest first, ending at `night`. */
export function lastNights(dreams: DreamLike[], night: string, n: number): NightMark[] {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(night, i - n + 1);
    const ofNight = dreams.filter((d) => d.dreamDate === date);
    return { date, recorded: ofNight.length > 0, lucid: ofNight.some((d) => d.isLucid) };
  });
}

/** Totals for the last `days` nights ending at `night`. */
export function summary(dreams: DreamLike[], night: string, days: number) {
  const from = addDays(night, -days + 1);
  const inRange = dreams.filter((d) => d.dreamDate >= from && d.dreamDate <= night);
  return {
    dreams: inRange.length,
    lucid: inRange.filter((d) => d.isLucid).length,
    nights: new Set(inRange.map((d) => d.dreamDate)).size,
  };
}

/** Most used tags, most frequent first; ties alphabetical. These double as dream signs. */
export function topTags(dreams: DreamLike[], n: number): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const d of dreams) for (const tag of d.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'tr'))
    .slice(0, n);
}
