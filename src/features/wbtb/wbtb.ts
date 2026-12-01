import { atMinutes, parseHm } from '@/lib/date';

/**
 * The next `nights` WBTB alarm times: bedtime plus `hours`, strictly after `now`.
 * Starts from yesterday's bedtime so that at 02:00 tonight's 04:30 alarm is still found.
 */
export function planWbtb(now: Date, bedtime: string, hours: number, nights: number): Date[] {
  const minutes = parseHm(bedtime) + Math.round(hours * 60);
  const alarms: Date[] = [];
  for (let day = -1; alarms.length < nights; day++) {
    const at = atMinutes(now, minutes, day);
    if (at > now) alarms.push(at);
  }
  return alarms;
}
