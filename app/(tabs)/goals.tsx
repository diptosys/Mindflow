import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Caption, Card, Heading, IconBadge, PageHeader, ProgressBar, Screen, type IconName } from '../../src/ui/components';
import { radius, space } from '../../src/theme/tokens';
import { useWideScreen } from '../../src/ui/useWideScreen';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { useCurrentDate } from '../../src/ui/useCurrentDate';
import { goalProgress, progressLabel } from '../../src/features/goals/progress';
import { displayTitle } from '../../src/features/goals/labels';
import type { Goal } from '../../src/storage/types';

const PERIOD_NAMES = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const;
const KIND_ICONS: Record<Goal['kind'], IconName> = {
  practiceMinutes: 'timer-outline',
  practiceSessions: 'meditation',
  custom: 'star-outline',
};

export default function GoalsScreen() {
  const { data, update } = useAppData();
  const c = useColors();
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
      <View key={goal.id} style={wide ? styles.cellWide : styles.cell}>
        <Card style={styles.card}>
          <View style={styles.head}>
            <IconBadge name={KIND_ICONS[goal.kind]} />
            <View style={styles.grow}>
              <Heading>{displayTitle(goal)}</Heading>
            </View>
            <View style={[styles.pill, { backgroundColor: c.accentSoft }]}>
              <Caption color="text">{goal.paused ? 'Paused' : PERIOD_NAMES[goal.period]}</Caption>
            </View>
          </View>
          <ProgressBar value={p.current / p.target} />
          <Body muted>{p.done ? `Done: ${progressLabel(goal, p)}` : progressLabel(goal, p)}</Body>
          <View style={styles.actions}>
            {goal.kind === 'custom' && !goal.paused ? (
              <Button label="Mark done once" icon="check" onPress={() => tick(goal)} />
            ) : null}
            <Button
              label="Edit"
              icon="pencil-outline"
              kind="secondary"
              onPress={() => router.push({ pathname: '/goal-edit', params: { id: goal.id } })}
            />
          </View>
        </Card>
      </View>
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
      {active.length > 0 ? <View style={styles.grid}>{active.map(renderGoal)}</View> : null}
      <Button label="Add a goal" icon="plus" onPress={() => router.push('/goal-edit')} />
      {paused.length > 0 ? (
        <>
          <Heading>Paused</Heading>
          <View style={styles.grid}>{paused.map(renderGoal)}</View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: space.lg },
  cell: { width: '100%' },
  cellWide: { width: '48.5%' },
  card: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  pill: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  empty: { alignItems: 'center' },
});
