import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { iconSize } from '../../theme/tokens';
import { Icon } from '../../ui/components';

const DURATION_MS = 2200;
const PIECES = Array.from({ length: 28 }, (_, i) => ({
  // Spread evenly but not in a straight line.
  x: ((i * 37) % 100) / 100,
  delay: (i % 7) * 70,
  spin: i % 2 === 0 ? 1 : -1,
  color: i % 3 === 0 ? ('danger' as const) : ('accent' as const),
}));

/** A short shower of leaves for a milestone. Never shown when the device asks for less motion. */
export function Confetti({ onDone }: { onDone: () => void }) {
  const { height } = useWindowDimensions();
  const [fall] = useState(() => PIECES.map(() => new Animated.Value(0)));
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let shower: Animated.CompositeAnimation | undefined;
    // Asked here, before anything moves, rather than assumed until the answer arrives.
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled()).then((reduced) => {
      if (!live) return;
      if (reduced) return onDone();
      setShown(true);
      shower = Animated.parallel(
        fall.map((value, i) =>
          Animated.timing(value, {
            toValue: 1,
            delay: PIECES[i].delay,
            duration: DURATION_MS - PIECES[i].delay,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ),
      );
      shower.start();
      timer = setTimeout(onDone, DURATION_MS);
    });
    return () => {
      live = false;
      if (timer) clearTimeout(timer);
      shower?.stop();
    };
  }, [fall, onDone]);

  if (!shown) return null;

  return (
    <View testID="confetti" pointerEvents="none" style={[StyleSheet.absoluteFill, styles.layer]}>
      {PIECES.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              left: `${p.x * 94}%`,
              opacity: fall[i].interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: fall[i].interpolate({ inputRange: [0, 1], outputRange: [-iconSize.lg, height] }) },
                { rotate: fall[i].interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin * 540}deg`] }) },
              ],
            },
          ]}
        >
          <Icon name="leaf" color={p.color} size={iconSize.md} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { overflow: 'hidden' },
  piece: { position: 'absolute', top: 0 },
});
