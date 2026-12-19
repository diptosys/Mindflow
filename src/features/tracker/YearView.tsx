import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '../../theme/colors';
import { DISABLED_OPACITY, PRESSED_OPACITY, radius, space } from '../../theme/tokens';
import { Caption, Card, Grid } from '../../ui/components';
import { PeriodNav, Stats } from './parts';
import { PopIn } from './PopIn';
import {
  bestStreak, dayKey, keyOf, MONTH_NAMES, monthPrefix, monthWeeks, plural, summary, type DayTotals,
} from './streaks';

export function YearView({
  totals,
  today,
  weekStart,
  year,
  onMove,
  onOpenMonth,
}: {
  totals: DayTotals;
  today: Date;
  weekStart: number;
  year: number;
  onMove: (years: number) => void;
  onOpenMonth: (month: number) => void;
}) {
  const c = useColors();
  const total = summary(totals, String(year));
  return (
    <Card>
      <PeriodNav
        title={String(year)}
        unit="year"
        onPrevious={() => onMove(-1)}
        onNext={() => onMove(1)}
        atEnd={year >= today.getFullYear()}
      />
      <Grid key={year} columns={3} gap="md">
        {MONTH_NAMES.map((name, month) => {
          const future = monthPrefix(year, month) > dayKey(today).slice(0, 7);
          const days = summary(totals, monthPrefix(year, month)).days;
          return (
          <PopIn key={name} delay={month * 45}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${name} ${year}: ${plural(days, 'day')} practised`}
              accessibilityState={{ disabled: future }}
              disabled={future}
              onPress={() => onOpenMonth(month)}
              style={({ pressed }) => [styles.block, { opacity: future ? DISABLED_OPACITY : pressed ? PRESSED_OPACITY : 1 }]}
            >
              <Caption color="text">{name.slice(0, 3)}</Caption>
              {monthWeeks(year, month, weekStart).map((week, row) => (
                <View key={row} style={styles.week}>
                  {week.map((day, column) => (
                    <View
                      key={column}
                      // Practised days are filled, others are hollow, so colour isn't the only difference.
                      style={[
                        styles.dot,
                        day !== null &&
                          (totals.has(keyOf(year, month, day))
                            ? { backgroundColor: c.accent, borderColor: c.accent }
                            : { borderColor: c.muted }),
                      ]}
                    />
                  ))}
                </View>
              ))}
            </Pressable>
          </PopIn>
          );
        })}
      </Grid>
      <Stats
        items={[
          { value: total.days, label: 'days' },
          { value: total.minutes, label: 'minutes' },
          { value: bestStreak(totals, String(year)), label: 'best streak' },
        ]}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space.xs },
  week: { flexDirection: 'row', gap: space.xs },
  dot: { flex: 1, aspectRatio: 1, borderRadius: radius.pill, borderWidth: 1, borderColor: 'transparent' },
});
