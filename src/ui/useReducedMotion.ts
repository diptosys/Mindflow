import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// Asked once as the app starts, so screens opened later know the answer on their first frame.
let known = false;
AccessibilityInfo.isReduceMotionEnabled()?.then((value) => {
  known = value;
});

/** True when the device asks for less motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(known);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()?.then((value) => {
      if (live) setReduced(value);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}
