import { StyleSheet, View } from 'react-native';
import { space } from '../../theme/tokens';
import { Caption, Card, Heading, ProgressBar } from '../../ui/components';
import { PopIn } from './PopIn';
import { bestStreak, daysInYear, plural, practiceYears, summary, type DayTotals } from './streaks';

export function AllYearsView({ totals, today }: { totals: DayTotals; today: Date }) {
  return (
    <Card>
      {practiceYears(totals, today).map((year, i) => {
        const total = summary(totals, String(year));
        return (
          <PopIn key={year} delay={i * 90}>
            <View style={styles.year}>
              <Heading>{String(year)}</Heading>
              <ProgressBar value={total.days / daysInYear(year)} label={`Share of ${year} practised`} />
              <Caption>
                {plural(total.days, 'day')} · {plural(total.minutes, 'minute')} · best streak{' '}
                {plural(bestStreak(totals, String(year)), 'day')}
              </Caption>
            </View>
          </PopIn>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({ year: { gap: space.sm } });
