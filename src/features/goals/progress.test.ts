import type { Goal, Session, Tick } from '../../storage/types';
import { goalProgress, pastProgress, progressLabel } from './progress';

const now = new Date(2026, 11, 16, 15, 0); // Wednesday
const at = (day: number, hour = 8) => new Date(2026, 11, day, hour).toISOString();

const session = (id: string, day: number, minutes: number): Session => ({
  id, startedAt: at(day), plannedMinutes: minutes, actualMinutes: minutes, completed: true,
});

const goal = (over: Partial<Goal>): Goal => ({
  id: 'g1', kind: 'practiceMinutes', title: '', target: 10, period: 'daily',
  paused: false, createdAt: new Date(2026, 10, 1).toISOString(), ...over,
});

const sessions = [session('a', 16, 6), session('b', 15, 10), session('c', 14, 5), session('d', 9, 20)];
const ticks: Tick[] = [
  { goalId: 'g1', time: at(16, 21) },
  { goalId: 'g1', time: at(15, 21) },
  { goalId: 'other', time: at(16, 21) },
];

describe('goalProgress', () => {
  it('adds up practice minutes for today', () => {
    expect(goalProgress(goal({}), { sessions, ticks }, now, 1)).toEqual({ current: 6, target: 10, done: false });
  });

  it('counts sessions this week (Monday start)', () => {
    const g = goal({ kind: 'practiceSessions', period: 'weekly', target: 3 });
    expect(goalProgress(g, { sessions, ticks }, now, 1)).toEqual({ current: 3, target: 3, done: true });
  });

  it('counts only this goal\'s ticks', () => {
    const g = goal({ kind: 'custom', target: 1 });
    expect(goalProgress(g, { sessions, ticks }, now, 1)).toEqual({ current: 1, target: 1, done: true });
  });

  it('adds up minutes for the month', () => {
    const g = goal({ period: 'monthly', target: 100 });
    expect(goalProgress(g, { sessions, ticks }, now, 1).current).toBe(41);
  });
});

describe('pastProgress', () => {
  it('lists earlier days, newest first', () => {
    const past = pastProgress(goal({}), { sessions, ticks }, now, 1, 2);
    expect(past.map((p) => p.current)).toEqual([10, 5]);
    expect(past[0].range.start).toEqual(new Date(2026, 11, 15));
    expect(past[0].done).toBe(true);
  });

  it('stops at the day the goal was created', () => {
    const g = goal({ createdAt: new Date(2026, 11, 15, 12).toISOString() });
    const past = pastProgress(g, { sessions, ticks }, now, 1, 7);
    expect(past).toHaveLength(1);
  });
});

describe('progressLabel', () => {
  it('names the unit', () => {
    expect(progressLabel(goal({}), { current: 6, target: 10, done: false })).toBe('6 of 10 minutes');
    expect(progressLabel(goal({ kind: 'practiceSessions' }), { current: 1, target: 5, done: false })).toBe('1 of 5 sessions');
    expect(progressLabel(goal({ kind: 'custom' }), { current: 0, target: 1, done: false })).toBe('0 of 1 times');
  });
});
