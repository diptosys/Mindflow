import React, { useEffect, useState } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from '../../ui/useReducedMotion';

/** Springs its content into place after `delay`. Still with reduced motion. */
export function PopIn({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = Animated.timing(value, {
      toValue: 1,
      delay: reduced ? 0 : delay,
      duration: reduced ? 0 : 320,
      easing: Easing.out(Easing.back(2)),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [value, delay, reduced]);
  const scale = value.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  return <Animated.View style={[style, { opacity: value, transform: [{ scale }] }]}>{children}</Animated.View>;
}
