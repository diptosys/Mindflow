/** Streaks and calendar totals, worked out from saved sessions in the phone's local time. */

export interface DayTotal {
  minutes: number;
  sessions: number;
}

/** Practised days only, keyed by `dayKey`. */
export type DayTotals = ReadonlyMap<string, DayTotal>;

export interface Summary {
  days: number;
  minutes: number;
  sessions: number;
}

export const MILESTONES = [3, 7, 30, 100, 365];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD. `month` counts from 0, like JavaScript's. */
export function keyOf(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function dayKey(date: Date): string {
  return keyOf(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whole calendar days from `key`, so clock changes never skip or repeat a day. */
function shift(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

export function dayTotals(sessions: { startedAt: string; actualMinutes: number }[]): DayTotals {
  const totals = new Map<string, DayTotal>();
  for (const s of sessions) {
    const started = new Date(s.startedAt);
    // An unreadable date (from a hand-edited backup) is left out rather than breaking the calendar.
    if (Number.isNaN(started.getTime())) continue;
    const key = dayKey(started);
    const day = totals.get(key) ?? { minutes: 0, sessions: 0 };
    totals.set(key, { minutes: day.minutes + s.actualMinutes, sessions: day.sessions + 1 });
  }
  return totals;
}

/** Days in a row up to today. Yesterday's streak is still alive until today ends. */
export function currentStreak(totals: DayTotals, today: Date): number {
  let key = dayKey(today);
  if (!totals.has(key)) key = shift(key, -1);
  let count = 0;
  while (totals.has(key)) {
    count += 1;
    key = shift(key, -1);
  }
  return count;
}

/** The longest run of days, over everything or within keys starting with `prefix` (a year). */
export function bestStreak(totals: DayTotals, prefix = ''): number {
  const keys = [...totals.keys()].filter((k) => k.startsWith(prefix)).sort();
  let best = 0;
  let run = 0;
  let previous = '';
  for (const key of keys) {
    run = previous && shift(previous, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return best;
}

/** Totals for a year (`"2026"`) or a month (`"2026-03"`). */
export function summary(totals: DayTotals, prefix: string): Summary {
  const result = { days: 0, minutes: 0, sessions: 0 };
  for (const [key, day] of totals) {
    if (!key.startsWith(prefix)) continue;
    result.days += 1;
    result.minutes += day.minutes;
    result.sessions += day.sessions;
  }
  return result;
}

export function monthPrefix(year: number, month: number): string {
  return `${year}-${pad(month + 1)}`;
}

export function daysInYear(year: number): number {
  return new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;
}

/** The month as rows of 7, with null before the 1st and after the last day. */
export function monthWeeks(year: number, month: number, weekStart: number): (number | null)[][] {
  const lead = (new Date(year, month, 1).getDay() - weekStart + 7) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export function weekdayLabels(weekStart: number): string[] {
  return WEEKDAYS.map((_, i) => WEEKDAYS[(weekStart + i) % 7]);
}

/** Every year from the first practice to this one, newest first. */
export function practiceYears(totals: DayTotals, today: Date): number[] {
  const now = today.getFullYear();
  const first = Math.min(now, ...[...totals.keys()].map((k) => Number(k.slice(0, 4))));
  return Array.from({ length: now - first + 1 }, (_, i) => now - i);
}

/** "December 16, 2026: 10 minutes, 1 session", as read out and shown for a day. */
export function describeDay(key: string, totals: DayTotals): string {
  const [y, m, d] = key.split('-').map(Number);
  const day = totals.get(key);
  const what = day ? `${plural(day.minutes, 'minute')}, ${plural(day.sessions, 'session')}` : 'no practice';
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}: ${what}`;
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}
