import {
  bestStreak, currentStreak, dayKey, daysInYear, dayTotals, monthWeeks, practiceYears, summary, weekdayLabels, describeDay,
} from './streaks';

const at = (y: number, m: number, d: number, minutes = 10) => ({
  startedAt: new Date(y, m - 1, d, 9).toISOString(),
  actualMinutes: minutes,
});

describe('streaks', () => {
  const totals = dayTotals([
    at(2025, 12, 30), at(2025, 12, 31), at(2026, 1, 1), at(2026, 1, 1, 5),
    at(2026, 3, 30), at(2026, 3, 31), at(2026, 4, 2),
  ]);

  it('adds up the sessions of one day', () => {
    expect(totals.get('2026-01-01')).toEqual({ minutes: 15, sessions: 2 });
  });

  it('describes a day, and leaves out unreadable dates', () => {
    expect(describeDay('2026-01-01', totals)).toBe('January 1, 2026: 15 minutes, 2 sessions');
    expect(describeDay('2026-01-02', totals)).toBe('January 2, 2026: no practice');
    expect(dayTotals([{ startedAt: 'nonsense', actualMinutes: 5 }]).size).toBe(0);
  });

  it('counts back from today, or from yesterday while today is empty', () => {
    expect(currentStreak(totals, new Date(2026, 0, 1))).toBe(3);
    expect(currentStreak(totals, new Date(2026, 0, 2))).toBe(3);
    expect(currentStreak(totals, new Date(2026, 0, 3))).toBe(0);
  });

  it('finds the longest run, across years or inside one', () => {
    expect(bestStreak(totals)).toBe(3);
    expect(bestStreak(totals, '2026')).toBe(2);
    expect(bestStreak(dayTotals([]))).toBe(0);
  });

  it('totals a month or a year', () => {
    expect(summary(totals, '2026-03')).toEqual({ days: 2, minutes: 20, sessions: 2 });
    expect(summary(totals, '2025').days).toBe(2);
  });

  it('lists years from the first practice to this one', () => {
    expect(practiceYears(totals, new Date(2027, 5, 1))).toEqual([2027, 2026, 2025]);
    expect(practiceYears(dayTotals([]), new Date(2026, 5, 1))).toEqual([2026]);
  });
});

describe('calendar', () => {
  it('lays a month out in weeks from the chosen first day', () => {
    // December 2026 starts on a Tuesday.
    expect(monthWeeks(2026, 11, 1)[0]).toEqual([null, 1, 2, 3, 4, 5, 6]);
    expect(monthWeeks(2026, 11, 0)[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(monthWeeks(2026, 11, 1).flat().filter(Boolean)).toHaveLength(31);
    expect(weekdayLabels(6).slice(0, 3)).toEqual(['Sat', 'Sun', 'Mon']);
  });

  it('knows leap years and local dates', () => {
    expect(daysInYear(2028)).toBe(366);
    expect(daysInYear(2026)).toBe(365);
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
