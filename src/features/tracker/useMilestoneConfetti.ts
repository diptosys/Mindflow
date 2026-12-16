import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { MILESTONES } from './streaks';

/** Milestones already celebrated since the app was opened. */
const celebrated = new Set<number>();

/** True while a milestone streak is being celebrated. Starts only once the screen is in view. */
export function useMilestoneConfetti(streak: number): [boolean, () => void] {
  const [celebrating, setCelebrating] = useState(false);
  useFocusEffect(
    useCallback(() => {
      if (!MILESTONES.includes(streak) || celebrated.has(streak)) return;
      celebrated.add(streak);
      setCelebrating(true);
    }, [streak]),
  );
  const done = useCallback(() => setCelebrating(false), []);
  return [celebrating, done];
}
