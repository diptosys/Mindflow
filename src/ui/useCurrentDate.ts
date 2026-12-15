import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * The current date and time, read on each render. The screen also renders again when it gains focus
 * and when the app comes back to the foreground, so a screen kept open overnight shows today.
 * Only re-renders: it never changes saved data.
 */
export function useCurrentDate(): Date {
  const [, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);
  useFocusEffect(refresh);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);
  return new Date();
}
