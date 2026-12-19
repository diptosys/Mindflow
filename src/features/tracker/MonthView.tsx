import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../theme/colors';
import { PRESSED_OPACITY, radius, space, TOUCH, type } from '../../theme/tokens';
import { Body, Caption, Card } from '../../ui/components';
import { PeriodNav, Stats } from './parts';
import { PopIn } from './PopIn';
import {
  dayKey, describeDay, keyOf, MONTH_NAMES, monthPrefix, monthWeeks, summary, weekdayLabels, type DayTotals,
} from './streaks';

export function MonthView({
  totals,
  today,
  weekStart,
  year,
  month,
  onMove,
}: {
  totals: DayTotals;
  today: Date;
  weekStart: number;
  year: number;
  month: number;
  onMove: (months: number) => void;
}) {
  const c = useColors();
  const [picked, setPicked] = useState<string | null>(null);
  const todayKey = dayKey(today);
  const prefix = monthPrefix(year, month);
  // The tapped day while it is in this month, otherwise today when this month holds it.
  const selected = picked?.startsWith(prefix) ? picked : todayKey.startsWith(prefix) ? todayKey : null;
  const total = summary(totals, prefix);

  return (
    <Card style={styles.card}>
      <PeriodNav
        title={`${MONTH_NAMES[month]} ${year}`}
        unit="month"
        onPrevious={() => onMove(-1)}
        onNext={() => onMove(1)}
        atEnd={prefix >= todayKey.slice(0, 7)}
      />
      <View style={styles.week}>
        {weekdayLabels(weekStart).map((label) => (
          <View key={label} style={styles.cell}>
            <Caption>{label}</Caption>
          </View>
        ))}
      </View>
      {/* Keyed by month, so the days pop in again each time the month changes. */}
      <View key={prefix}>
        {monthWeeks(year, month, weekStart).map((week, row) => (
          <View key={row} style={styles.week}>
            {week.map((day, column) => {
              if (day === null) return <View key={column} style={styles.cell} />;
              const key = keyOf(year, month, day);
              const practised = totals.has(key);
              const isToday = key === todayKey;
              return (
                <PopIn key={column} style={styles.cell} delay={(row * 7 + column) * 18}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={describeDay(key, totals)}
                    accessibilityState={{ selected: key === selected }}
                    onPress={() => setPicked(key)}
                    // The tapped day is marked behind the circle, so fill still only means "practised".
                    style={({ pressed }) => [
                      styles.press,
                      key === selected && { backgroundColor: c.accentSoft },
                      { opacity: pressed ? PRESSED_OPACITY : 1 },
                    ]}
                  >
                    {/* Today has a ring set apart from the circle, visible whether or not it is filled. */}
                    <View style={[styles.ring, { borderColor: isToday ? c.accent : 'transparent' }]}>
                      <View style={[styles.day, practised && { backgroundColor: c.accent }]}>
                        <Text
                          style={[type.label, { color: practised ? c.accentText : key > todayKey ? c.muted : c.text }]}
                        >
                          {day}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                </PopIn>
              );
            })}
          </View>
        ))}
      </View>
      {selected ? <Body>{describeDay(selected, totals)}</Body> : <Body muted>Tap a day to see it.</Body>}
      <Stats
        items={[
          { value: total.days, label: 'days' },
          { value: total.sessions, label: 'sessions' },
          { value: total.minutes, label: 'minutes' },
        ]}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  // Narrower sides than other cards, so seven day targets fit on a phone.
  card: { paddingHorizontal: space.sm },
  week: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  press: {
    alignSelf: 'stretch',
    minHeight: TOUCH,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: TOUCH - space.xs,
    height: TOUCH - space.xs,
    borderWidth: 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: TOUCH - space.md,
    height: TOUCH - space.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
