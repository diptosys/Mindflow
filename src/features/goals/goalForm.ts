import type { Goal, GoalKind, Period } from '../../storage/types';

export interface GoalForm {
  kind: GoalKind;
  title: string;
  targetText: string;
  period: Period;
}

export type GoalFormResult = { ok: true; target: number } | { ok: false; error: string };

export function emptyForm(): GoalForm {
  return { kind: 'practiceMinutes', title: '', targetText: '10', period: 'daily' };
}

export function formFromGoal(goal: Goal): GoalForm {
  return { kind: goal.kind, title: goal.title, targetText: String(goal.target), period: goal.period };
}

/** Checks the form. A custom goal needs a title; every goal needs a whole-number target from 1 to 9999. */
export function checkForm(form: GoalForm): GoalFormResult {
  if (form.kind === 'custom' && form.title.trim() === '') {
    return { ok: false, error: 'Give this goal a name.' };
  }
  const t = form.targetText.trim();
  if (!/^\d{1,4}$/.test(t) || Number(t) < 1) {
    return { ok: false, error: 'Enter a whole number from 1 to 9999.' };
  }
  return { ok: true, target: Number(t) };
}

/** A new goal, or `existing` with the form's changes. Kind can't change once a goal exists, so its history stays meaningful. */
export function goalFromForm(form: GoalForm, target: number, existing: Goal | null, id: string, now: Date): Goal {
  if (existing) {
    return { ...existing, title: form.title.trim(), target, period: form.period };
  }
  return {
    id,
    kind: form.kind,
    title: form.title.trim(),
    target,
    period: form.period,
    paused: false,
    createdAt: now.toISOString(),
  };
}
