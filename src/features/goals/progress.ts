import type { Goal, Session, Tick, WeekStart } from '../../storage/types';
import { periodRange, previousRange, inRange, type PeriodRange } from './periods';

export interface Progress {
  current: number;
  target: number;
  done: boolean;
}

export interface PastProgress extends Progress {
  range: PeriodRange;
}

export interface ProgressSources {
  sessions: Session[];
  ticks: Tick[];
}

export function progressInRange(goal: Goal, src: ProgressSources, range: PeriodRange): Progress {
  let current = 0;
  if (goal.kind === 'practiceMinutes') {
    current = src.sessions
      .filter((s) => inRange(s.startedAt, range))
      .reduce((sum, s) => sum + s.actualMinutes, 0);
  } else if (goal.kind === 'practiceSessions') {
    current = src.sessions.filter((s) => inRange(s.startedAt, range)).length;
  } else {
    current = src.ticks.filter((t) => t.goalId === goal.id && inRange(t.time, range)).length;
  }
  return { current, target: goal.target, done: current >= goal.target };
}

export function goalProgress(goal: Goal, src: ProgressSources, now: Date, weekStart: WeekStart): Progress {
  return progressInRange(goal, src, periodRange(goal.period, now, weekStart));
}

/** The `count` periods before the current one, newest first, never earlier than the goal's creation. */
export function pastProgress(
  goal: Goal,
  src: ProgressSources,
  now: Date,
  weekStart: WeekStart,
  count: number,
): PastProgress[] {
  const created = new Date(goal.createdAt).getTime();
  const out: PastProgress[] = [];
  let range = periodRange(goal.period, now, weekStart);
  for (let i = 0; i < count; i++) {
    range = previousRange(goal.period, range, weekStart);
    if (range.end.getTime() <= created) break;
    out.push({ ...progressInRange(goal, src, range), range });
  }
  return out;
}

/** Short label for the progress bar, e.g. "6 of 10 minutes". */
export function progressLabel(goal: Goal, p: Progress): string {
  const unit = goal.kind === 'practiceMinutes' ? 'minute' : goal.kind === 'practiceSessions' ? 'session' : 'time';
  // The unit agrees with the target: "0 of 1 session", "2 of 3 sessions".
  return `${p.current} of ${p.target} ${unit}${p.target === 1 ? '' : 's'}`;
}
