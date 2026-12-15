import { checkForm, emptyForm, formFromGoal, goalFromForm } from './goalForm';
import type { Goal } from '../../storage/types';

const goal: Goal = {
  id: 'g1',
  kind: 'practiceSessions',
  title: '',
  target: 5,
  period: 'weekly',
  paused: true,
  createdAt: '2026-12-01T00:00:00.000Z',
};

describe('checkForm', () => {
  it('accepts the empty form defaults', () => {
    expect(checkForm(emptyForm())).toEqual({ ok: true, target: 10 });
  });

  it('needs a name for a custom goal only', () => {
    expect(checkForm({ ...emptyForm(), kind: 'custom', title: '  ' })).toEqual({
      ok: false,
      error: 'Give this goal a name.',
    });
    expect(checkForm({ ...emptyForm(), kind: 'custom', title: 'Walk outside' }).ok).toBe(true);
  });

  it('needs a whole-number target from 1 to 9999', () => {
    for (const bad of ['', '0', '-1', '2.5', 'ten', '10000']) {
      expect(checkForm({ ...emptyForm(), targetText: bad }).ok).toBe(false);
    }
    expect(checkForm({ ...emptyForm(), targetText: ' 9999 ' })).toEqual({ ok: true, target: 9999 });
  });
});

describe('goalFromForm', () => {
  it('creates a running goal with a trimmed title', () => {
    const now = new Date('2026-12-15T08:00:00.000Z');
    const g = goalFromForm({ kind: 'custom', title: ' Walk ', targetText: '3', period: 'weekly' }, 3, null, 'new1', now);
    expect(g).toEqual({
      id: 'new1',
      kind: 'custom',
      title: 'Walk',
      target: 3,
      period: 'weekly',
      paused: false,
      createdAt: '2026-12-15T08:00:00.000Z',
    });
  });

  it('keeps id, kind, paused and createdAt when editing', () => {
    const form = { ...formFromGoal(goal), kind: 'custom' as const, targetText: '7', period: 'monthly' as const };
    const g = goalFromForm(form, 7, goal, 'ignored', new Date());
    expect(g).toEqual({ ...goal, target: 7, period: 'monthly' });
  });
});
