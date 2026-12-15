import type { Period, WeekStart } from '../../storage/types';

export interface PeriodRange {
  /** Inclusive, local time. */
  start: Date;
  /** Exclusive, local time. */
  end: Date;
}

/** The daily, weekly or monthly period that contains `now`, in the phone's local time. */
export function periodRange(period: Period, now: Date, weekStart: WeekStart): PeriodRange {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  if (period === 'daily') {
    return { start: new Date(y, m, d), end: new Date(y, m, d + 1) };
  }
  if (period === 'weekly') {
    const back = (now.getDay() - weekStart + 7) % 7;
    return { start: new Date(y, m, d - back), end: new Date(y, m, d - back + 7) };
  }
  return { start: new Date(y, m, 1), end: new Date(y, m + 1, 1) };
}

/** The period just before `range`. */
export function previousRange(period: Period, range: PeriodRange, weekStart: WeekStart): PeriodRange {
  return periodRange(period, new Date(range.start.getTime() - 1), weekStart);
}

export function inRange(isoTime: string, range: PeriodRange): boolean {
  const t = new Date(isoTime).getTime();
  return t >= range.start.getTime() && t < range.end.getTime();
}
