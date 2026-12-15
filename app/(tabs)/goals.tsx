import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Card, Heading, ProgressBar, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { useCurrentDate } from '../../src/ui/useCurrentDate';
import { goalProgress, progressLabel } from '../../src/features/goals/progress';
import { displayTitle } from '../../src/features/goals/labels';
import type { Goal } from '../../src/storage/types';

const PERIOD_NAMES = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const;

export default function GoalsScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const now = useCurrentDate();
  const active = data.goals.filter((g) => !g.paused);
  const paused = data.goals.filter((g) => g.paused);

  function tick(goal: Goal) {
    update((d) => ({ ...d, ticks: [...d.ticks, { goalId: goal.id, time: new Date().toISOString() }] }));
  }

  function renderGoal(goal: Goal) {
    const p = goalProgress(goal, data, now, data.settings.weekStart);
    return (
      <Card key={goal.id}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Heading>{displayTitle(goal)}</Heading>
          <Text style={{ color: c.muted }}>{goal.paused ? 'Paused' : PERIOD_NAMES[goal.period]}</Text>
        </View>
        <ProgressBar value={p.current / p.target} />
        <Body muted>{p.done ? `Done: ${progressLabel(goal, p)}` : progressLabel(goal, p)}</Body>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {goal.kind === 'custom' && !goal.paused ? (
            <Button label="Mark done once" onPress={() => tick(goal)} />
          ) : null}
          <Button
            label="Edit"
            kind="secondary"
            onPress={() => router.push({ pathname: '/goal-edit', params: { id: goal.id } })}
          />
        </View>
      </Card>
    );
  }

  return (
    <Screen>
      <Title>Goals</Title>
      {data.goals.length === 0 ? (
        <Body muted>No goals yet. Add one to track your practice, or anything else you want to do regularly.</Body>
      ) : null}
      {active.map(renderGoal)}
      <Button label="Add a goal" onPress={() => router.push('/goal-edit')} />
      {paused.length > 0 ? (
        <>
          <Heading>Paused</Heading>
          {paused.map(renderGoal)}
        </>
      ) : null}
    </Screen>
  );
}
