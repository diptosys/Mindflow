import type { Goal, Period } from '../../storage/types';

const PER: Record<Period, string> = { daily: 'a day', weekly: 'a week', monthly: 'a month' };

/** The goal's own title, or a generated one for practice goals left untitled. */
export function displayTitle(goal: Goal): string {
  const own = goal.title.trim();
  if (own) return own;
  if (goal.kind === 'practiceMinutes') return `Practise ${goal.target} minutes ${PER[goal.period]}`;
  if (goal.kind === 'practiceSessions') {
    return `Practise ${goal.target} ${goal.target === 1 ? 'time' : 'times'} ${PER[goal.period]}`;
  }
  return 'Untitled goal';
}

export function periodLabel(range: { start: Date }, period: Period): string {
  const opts: Intl.DateTimeFormatOptions =
    period === 'monthly' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' };
  const prefix = period === 'weekly' ? 'Week of ' : '';
  return prefix + range.start.toLocaleDateString(undefined, opts);
}
