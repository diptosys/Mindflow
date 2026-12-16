import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppData } from '../../src/storage/DataProvider';
import { Choice, Columns, PageHeader, Screen } from '../../src/ui/components';
import { useCurrentDate } from '../../src/ui/useCurrentDate';
import { space } from '../../src/theme/tokens';
import { AllYearsView } from '../../src/features/tracker/AllYearsView';
import { Confetti } from '../../src/features/tracker/Confetti';
import { MonthView } from '../../src/features/tracker/MonthView';
import { StreakCard } from '../../src/features/tracker/StreakCard';
import { useMilestoneConfetti } from '../../src/features/tracker/useMilestoneConfetti';
import { bestStreak, currentStreak, dayKey, dayTotals } from '../../src/features/tracker/streaks';
import { YearView } from '../../src/features/tracker/YearView';

type ViewName = 'month' | 'year' | 'all';
const VIEWS: { label: string; value: ViewName }[] = [
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
  { label: 'All years', value: 'all' },
];

export default function TrackerScreen() {
  const { data } = useAppData();
  const today = useCurrentDate();
  const [view, setView] = useState<ViewName>('month');
  // Null follows today, so a screen left open over midnight moves on with it.
  const [chosen, setChosen] = useState<Date | null>(null);
  const shown = chosen ?? today;

  const totals = dayTotals(data.sessions);
  const current = currentStreak(totals, today);
  const weekStart = data.settings.weekStart;
  const [confetti, endConfetti] = useMilestoneConfetti(current);

  // Reaching this month, or trying to pass it, goes back to following today.
  const move = (months: number) => {
    const target = new Date(shown.getFullYear(), shown.getMonth() + months, 1);
    setChosen(target >= new Date(today.getFullYear(), today.getMonth(), 1) ? null : target);
  };

  return (
    <View style={styles.fill}>
      <Screen>
        <PageHeader title="Tracker" />
        <Columns
          rightWeight={1.4}
          left={<StreakCard current={current} best={bestStreak(totals)} practisedToday={totals.has(dayKey(today))} />}
          right={
            <View style={styles.views}>
              <Choice options={VIEWS} value={view} onChange={setView} />
              {view === 'month' ? (
                <MonthView
                  totals={totals}
                  today={today}
                  weekStart={weekStart}
                  year={shown.getFullYear()}
                  month={shown.getMonth()}
                  onMove={move}
                />
              ) : view === 'year' ? (
                <YearView
                  totals={totals}
                  today={today}
                  weekStart={weekStart}
                  year={shown.getFullYear()}
                  onMove={(years) => move(years * 12)}
                  onOpenMonth={(month) => {
                    setChosen(new Date(shown.getFullYear(), month, 1));
                    setView('month');
                  }}
                />
              ) : (
                <AllYearsView totals={totals} today={today} />
              )}
            </View>
          }
        />
      </Screen>
      {confetti ? <Confetti onDone={endConfetti} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  views: { gap: space.lg },
});
