import type { Goal } from '../../storage/types';
import { displayTitle, periodLabel } from './labels';

const goal = (over: Partial<Goal>): Goal => ({
  id: 'g', kind: 'practiceMinutes', title: '', target: 10, period: 'daily', paused: false, createdAt: '', ...over,
});

describe('displayTitle', () => {
  it('uses the goal\'s own title when there is one', () => {
    expect(displayTitle(goal({ title: '  Evening calm ' }))).toBe('Evening calm');
  });

  it('builds a title for untitled practice goals', () => {
    expect(displayTitle(goal({}))).toBe('Practise 10 minutes a day');
    expect(displayTitle(goal({ kind: 'practiceSessions', target: 1, period: 'weekly' }))).toBe('Practise 1 time a week');
    expect(displayTitle(goal({ kind: 'practiceSessions', target: 5, period: 'monthly' }))).toBe('Practise 5 times a month');
  });
});

describe('periodLabel', () => {
  it('starts weekly labels with "Week of"', () => {
    expect(periodLabel({ start: new Date(2026, 11, 14) }, 'weekly').startsWith('Week of ')).toBe(true);
  });
});
