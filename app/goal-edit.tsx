import { useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Body, Button, Card, Choice, ErrorText, Heading, PageHeader, Screen, TextField } from '../src/ui/components';
import { useAppData } from '../src/storage/DataProvider';
import { confirm } from '../src/ui/dialog';
import { goBack } from '../src/ui/goBack';
import { newId } from '../src/storage/ids';
import { checkForm, emptyForm, formFromGoal, goalFromForm, type GoalForm } from '../src/features/goals/goalForm';
import { pastProgress, progressLabel } from '../src/features/goals/progress';
import { periodLabel } from '../src/features/goals/labels';
import type { GoalKind, Period } from '../src/storage/types';

const KIND_OPTIONS: { label: string; value: GoalKind }[] = [
  { label: 'Practice minutes', value: 'practiceMinutes' },
  { label: 'Practice sessions', value: 'practiceSessions' },
  { label: 'My own goal', value: 'custom' },
];
const PERIOD_OPTIONS: { label: string; value: Period }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];
const TARGET_LABEL: Record<GoalKind, string> = {
  practiceMinutes: 'Minutes',
  practiceSessions: 'Sessions',
  custom: 'Times',
};

export default function GoalEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update } = useAppData();
  const existing = useMemo(() => data.goals.find((g) => g.id === id) ?? null, [data.goals, id]);
  const [form, setForm] = useState<GoalForm>(() => (existing ? formFromGoal(existing) : emptyForm()));
  const [error, setError] = useState('');
  const nameLabel = form.kind === 'custom' ? 'Name' : 'Name (optional)';
  const history = existing ? pastProgress(existing, data, new Date(), data.settings.weekStart, 7) : [];

  // Any change clears the last error; Save checks the form again.
  const set = (patch: Partial<GoalForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setError('');
  };

  function save() {
    const result = checkForm(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const goal = goalFromForm(form, result.target, existing, newId(), new Date());
    update((d) => ({
      ...d,
      goals: existing ? d.goals.map((g) => (g.id === goal.id ? goal : g)) : [...d.goals, goal],
    }));
    goBack('/goals');
  }

  function togglePause() {
    if (!existing) return;
    update((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === existing.id ? { ...g, paused: !g.paused } : g)),
    }));
    goBack('/goals');
  }

  async function remove() {
    if (!existing) return;
    const ok = await confirm('Delete this goal?', 'Its history will be deleted too. This cannot be undone.', 'Delete');
    if (!ok) return;
    update((d) => ({
      ...d,
      goals: d.goals.filter((g) => g.id !== existing.id),
      ticks: d.ticks.filter((t) => t.goalId !== existing.id),
    }));
    goBack('/goals');
  }

  return (
    <Screen narrow bottom>
      <PageHeader title={existing ? 'Edit goal' : 'Add a goal'} />

      <Card>
        <Heading>What to track</Heading>
        {existing ? (
          <Body muted>{KIND_OPTIONS.find((k) => k.value === existing.kind)?.label}</Body>
        ) : (
          <Choice options={KIND_OPTIONS} value={form.kind} onChange={(kind) => set({ kind })} />
        )}

        <Heading>{nameLabel}</Heading>
        <TextField
          value={form.title}
          onChangeText={(title) => set({ title })}
          placeholder={form.kind === 'custom' ? 'For example, Walk outside' : 'Leave empty for an automatic name'}
          maxLength={60}
          accessibilityLabel={nameLabel}
        />

        <Heading>{TARGET_LABEL[form.kind]}</Heading>
        <TextField
          value={form.targetText}
          onChangeText={(targetText) => set({ targetText })}
          keyboardType="number-pad"
          maxLength={4}
          accessibilityLabel={TARGET_LABEL[form.kind]}
        />

        <Heading>How often</Heading>
        <Choice options={PERIOD_OPTIONS} value={form.period} onChange={(period) => set({ period })} />

        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button label="Save" icon="check" onPress={save} />
        <Button label="Cancel" kind="secondary" onPress={() => goBack('/goals')} />
      </Card>

      {existing ? (
        <>
          <Card>
            <Heading>Past results</Heading>
            {history.length === 0 ? <Body muted>No past results yet.</Body> : null}
            {history.map((h) => (
              <Body key={h.range.start.toISOString()}>
                {periodLabel(h.range, existing.period)}: {h.done ? `Done: ${progressLabel(existing, h)}` : progressLabel(existing, h)}
              </Body>
            ))}
          </Card>
          <Button label={existing.paused ? 'Resume goal' : 'Pause goal'} kind="secondary" onPress={togglePause} />
          <Button label="Delete goal" icon="trash-can-outline" kind="danger" onPress={remove} />
        </>
      ) : null}
    </Screen>
  );
}
