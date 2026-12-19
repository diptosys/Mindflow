import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../../theme/colors';
import { DISABLED_OPACITY, PRESSED_OPACITY, radius, space, TOUCH, type } from '../../theme/tokens';
import { Caption, Heading, Icon, type IconName } from '../../ui/components';

function Arrow({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled: boolean }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, { borderColor: c.border, opacity: disabled ? DISABLED_OPACITY : pressed ? PRESSED_OPACITY : 1 }]}
    >
      <Icon name={icon} />
    </Pressable>
  );
}

/** "‹ December 2026 ›": moves the calendar, never past the present. */
export function PeriodNav({
  title,
  unit,
  onPrevious,
  onNext,
  atEnd,
}: {
  title: string;
  unit: 'month' | 'year';
  onPrevious: () => void;
  onNext: () => void;
  atEnd: boolean;
}) {
  return (
    <View style={styles.nav}>
      <Arrow icon="chevron-left" label={`Previous ${unit}`} onPress={onPrevious} disabled={false} />
      <Heading>{title}</Heading>
      <Arrow icon="chevron-right" label={`Next ${unit}`} onPress={onNext} disabled={atEnd} />
    </View>
  );
}

export function Stats({ items }: { items: { value: number; label: string }[] }) {
  const c = useColors();
  return (
    <View style={styles.stats}>
      {items.map((item) => (
        <View key={item.label} accessible accessibilityLabel={`${item.value} ${item.label}`} style={styles.stat}>
          <Text style={[type.heading, { color: c.text }]}>{item.value}</Text>
          <Caption>{item.label}</Caption>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  arrow: {
    width: TOUCH,
    height: TOUCH,
    borderWidth: 1,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', justifyContent: 'space-around', gap: space.sm },
  stat: { alignItems: 'center' },
});
