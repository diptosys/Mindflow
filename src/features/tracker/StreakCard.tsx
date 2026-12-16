import { useCallback, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useColors } from '../../theme/colors';
import { space, type } from '../../theme/tokens';
import { Body, Caption, Card, IconBadge } from '../../ui/components';
import { useReducedMotion } from '../../ui/useReducedMotion';
import { plural } from './streaks';
import { useCountUp } from './useCountUp';

export function StreakCard({ current, best, practisedToday }: { current: number; best: number; practisedToday: boolean }) {
  const c = useColors();
  const reduced = useReducedMotion();
  const shown = useCountUp(current);
  const [pulse] = useState(() => new Animated.Value(1));

  // Only while the tab is in view.
  useFocusEffect(
    useCallback(() => {
    if (reduced || current === 0) return;
    const beat = (toValue: number) =>
      Animated.timing(pulse, { toValue, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([beat(1.12), beat(1)]));
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(1);
    };
    }, [pulse, reduced, current]),
  );

  return (
    <Card style={styles.card}>
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <IconBadge name="fire" large />
      </Animated.View>
      <View accessible accessibilityLabel={`Current streak: ${plural(current, 'day')}`} style={styles.count}>
        <Text style={[type.display, styles.number, { color: c.text }]}>{shown}</Text>
        <Body>day streak</Body>
      </View>
      <Caption>Best: {plural(best, 'day')}</Caption>
      {practisedToday ? null : (
        <Body muted>{current > 0 ? 'Practise today to keep your streak.' : 'Practise today to start a streak.'}</Body>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: space.sm },
  count: { alignItems: 'center' },
  number: { fontVariant: ['tabular-nums'] },
});
