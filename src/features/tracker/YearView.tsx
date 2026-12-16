import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '../../theme/colors';
import { radius, space } from '../../theme/tokens';
import { Caption, Card } from '../../ui/components';
import { PeriodNav, Stats } from './parts';
import { PopIn } from './PopIn';
import {
  bestStreak, keyOf, MONTH_NAMES, monthPrefix, monthWeeks, plural, summary, type DayTotals,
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
      <View key={year} style={styles.months}>
        {MONTH_NAMES.map((name, month) => (
          <PopIn key={name} delay={month * 45} style={styles.month}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${name}: ${plural(summary(totals, monthPrefix(year, month)).days, 'day')} practised`}
              onPress={() => onOpenMonth(month)}
              style={({ pressed }) => [styles.block, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Caption color="text">{name.slice(0, 3)}</Caption>
              {monthWeeks(year, month, weekStart).map((week, row) => (
                <View key={row} style={styles.week}>
                  {week.map((day, column) => (
                    <View
                      key={column}
                      style={[
                        styles.dot,
                        day !== null && { backgroundColor: totals.has(keyOf(year, month, day)) ? c.accent : c.track },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </Pressable>
          </PopIn>
        ))}
      </View>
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
  months: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.md },
  month: { width: '31%' },
  block: { gap: space.xs / 2 },
  week: { flexDirection: 'row', gap: space.xs / 2 },
  dot: { flex: 1, aspectRatio: 1, borderRadius: radius.pill },
});
