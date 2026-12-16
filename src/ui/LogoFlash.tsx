import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text } from 'react-native';
import { useColors, useIsDark } from '../theme/colors';
import { space, type } from '../theme/tokens';
import { useReducedMotion } from './useReducedMotion';

export const FLASH_IN_MS = 400;
export const FLASH_HOLD_MS = 600;
export const FLASH_OUT_MS = 300;

const MARKS = {
  light: require('../../assets/logo/mark.png') as number,
  dark: require('../../assets/logo/mark-dark.png') as number,
};
const MARK_SIZE = 180;

/**
 * The logo shown over the app once, as it opens. A tap skips it. With reduced motion it is a still
 * picture for the holding time only.
 */
export function LogoFlash({ onReady }: { onReady?: () => void }) {
  const c = useColors();
  const dark = useIsDark();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [enter] = useState(() => new Animated.Value(0));
  const [cover] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!visible) return;
    const animate = (value: Animated.Value, toValue: number, duration: number) =>
      Animated.timing(value, { toValue, duration, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();

    animate(enter, 1, reduced ? 0 : FLASH_IN_MS);
    const holdUntil = reduced ? FLASH_HOLD_MS : FLASH_IN_MS + FLASH_HOLD_MS;
    const leave = reduced ? null : setTimeout(() => animate(cover, 0, FLASH_OUT_MS), holdUntil);
    // Removed by a timer, not by the animation finishing, so it can never be left covering the app.
    const remove = setTimeout(() => setVisible(false), reduced ? holdUntil : holdUntil + FLASH_OUT_MS);
    return () => {
      if (leave) clearTimeout(leave);
      clearTimeout(remove);
    };
  }, [visible, reduced, enter, cover]);

  if (!visible) return null;

  const scale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });

  return (
    <Animated.View
      testID="logo-flash"
      onLayout={onReady}
      style={[StyleSheet.absoluteFill, { opacity: cover, backgroundColor: c.background }]}
    >
      <Pressable accessibilityRole="button" accessibilityLabel="Skip intro" onPress={() => setVisible(false)} style={styles.fill}>
        <Animated.View style={[styles.content, { opacity: enter, transform: [{ scale }] }]}>
          <Animated.Image source={MARKS[dark ? 'dark' : 'light']} style={styles.mark} />
          <Text style={[type.title, { color: c.text }]}>Mindflow</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: space.lg },
  mark: { width: MARK_SIZE, height: MARK_SIZE },
});
