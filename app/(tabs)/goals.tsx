import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Card, Grid, Heading, IconBadge, PageHeader, ProgressBar, Screen } from '../../src/ui/components';
import { space } from '../../src/theme/tokens';
import { useWideScreen } from '../../src/ui/useWideScreen';
import { useAppData } from '../../src/storage/DataProvider';
import { useCurrentDate } from '../../src/ui/useCurrentDate';
import { goalProgress, progressLabel } from '../../src/features/goals/progress';
import { displayTitle } from '../../src/features/goals/labels';
import { GoalHead } from '../../src/features/goals/GoalHead';
import type { Goal } from '../../src/storage/types';

export default function GoalsScreen() {
  const { data, update } = useAppData();
  const wide = useWideScreen();
  const now = useCurrentDate();
  const active = data.goals.filter((g) => !g.paused);
  const paused = data.goals.filter((g) => g.paused);

  function tick(goal: Goal) {
    update((d) => ({ ...d, ticks: [...d.ticks, { goalId: goal.id, time: new Date().toISOString() }] }));
  }

  function renderGoal(goal: Goal) {
    const p = goalProgress(goal, data, now, data.settings.weekStart);
    return (
      <Card key={goal.id} style={styles.card}>
        <GoalHead goal={goal} />
        <ProgressBar value={p.current / p.target} label={`Progress on ${displayTitle(goal)}`} />
        <Body muted>{p.done ? `Done: ${progressLabel(goal, p)}` : progressLabel(goal, p)}</Body>
        <View style={styles.actions}>
          {goal.kind === 'custom' && !goal.paused ? (
            <Button label="Mark done once" icon="check" kind="secondary" onPress={() => tick(goal)} />
          ) : null}
          <Button
            label="Edit"
            icon="pencil-outline"
            kind="secondary"
            onPress={() => router.push({ pathname: '/goal-edit', params: { id: goal.id } })}
          />
        </View>
      </Card>
    );
  }

  return (
    <Screen>
      <PageHeader title="Goals" />
      {data.goals.length === 0 ? (
        <Card style={styles.empty}>
          <IconBadge name="flag-outline" large />
          <Body muted>No goals yet. Add one to track your practice, or anything else you want to do regularly.</Body>
        </Card>
      ) : null}
      {active.length > 0 ? <Grid columns={wide ? 2 : 1}>{active.map(renderGoal)}</Grid> : null}
      <Button label="Add a goal" icon="plus" onPress={() => router.push('/goal-edit')} />
      {paused.length > 0 ? (
        <>
          <Heading>Paused</Heading>
          <Grid columns={wide ? 2 : 1}>{paused.map(renderGoal)}</Grid>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  empty: { alignItems: 'center' },
});
