import { atMinutes, parseHm } from '@/lib/date';

export const RC_PROMPT_COUNT = 8;

/**
 * Days planned ahead. iOS keeps at most 64 pending local notifications;
 * 3 days × 12 checks + 3 WBTB alarms stays below that. The plan is rebuilt on every app open.
 */
export const PLAN_DAYS = 3;

type Window = { start: string; end: string; count: number };

/**
 * `count` random times per day inside [start, end), one per equal slot so they never bunch up.
 * Only future times are returned; today's past slots are skipped.
 */
export function planRealityChecks(now: Date, { start, end, count }: Window, random: () => number, days = PLAN_DAYS): Date[] {
  const from = parseHm(start);
  const to = parseHm(end);
  if (to <= from || count < 1) return [];
  const times: Date[] = [];
  for (let day = 0; day < days; day++) {
    const dayStart = atMinutes(now, from, day).getTime();
    const slot = (atMinutes(now, to, day).getTime() - dayStart) / count;
    for (let i = 0; i < count; i++) {
      const at = new Date(Math.floor(dayStart + slot * (i + random())));
      if (at > now) times.push(at);
    }
  }
  return times;
}

/** 1-based prompt number for a random value in [0, 1). */
export const pickPrompt = (random: () => number) => 1 + Math.floor(random() * RC_PROMPT_COUNT);
