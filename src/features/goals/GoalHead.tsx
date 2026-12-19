import { StyleSheet, View } from 'react-native';
import { useColors } from '../../theme/colors';
import { radius, space } from '../../theme/tokens';
import { Caption, Heading, IconBadge, type IconName } from '../../ui/components';
import type { Goal } from '../../storage/types';
import { displayTitle } from './labels';

const PERIOD_NAMES = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const;
const KIND_ICONS: Record<Goal['kind'], IconName> = {
  practiceMinutes: 'timer-outline',
  practiceSessions: 'meditation',
  custom: 'star-outline',
};

/** The top row of a goal's card: its kind, its name and how often it repeats (or that it is paused). */
export function GoalHead({ goal }: { goal: Goal }) {
  const c = useColors();
  return (
    <View style={styles.head}>
      <IconBadge name={KIND_ICONS[goal.kind]} />
      <View style={styles.grow}>
        <Heading>{displayTitle(goal)}</Heading>
      </View>
      <View style={[styles.pill, { backgroundColor: c.accentSoft }]}>
        <Caption color="text">{goal.paused ? 'Paused' : PERIOD_NAMES[goal.period]}</Caption>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  pill: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
});
