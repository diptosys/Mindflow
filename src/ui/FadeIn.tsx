import React, { useEffect, useState } from 'react';
import { Animated, Easing, type ViewStyle } from 'react-native';
import { useReducedMotion } from './useReducedMotion';

/** Fades its content in once, unless the device asks for less motion. */
export function FadeIn({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: reduced ? 0 : 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [opacity, reduced]);
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
