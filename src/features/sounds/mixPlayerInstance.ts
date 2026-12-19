import { useSyncExternalStore } from 'react';
import { MixPlayer } from './MixPlayer';
import { SleepTimer } from './SleepTimer';
import { soundSource } from './catalog';

/** The one mix player shared by the Sounds tab and Practice. */
export const mixPlayer = new MixPlayer(soundSource);

/** The sleep timer for the mix, set on the Sounds tab. */
export const sleepTimer = new SleepTimer(mixPlayer);

const subscribe = (cb: () => void) => mixPlayer.subscribe(cb);

export function useMixPlaying(): boolean {
  return useSyncExternalStore(subscribe, () => mixPlayer.isPlaying(), () => false);
}

export function useMixFailed(): string[] {
  // A string snapshot, because a new array on every call would make React re-render forever.
  const joined = useSyncExternalStore(subscribe, () => mixPlayer.failedIds().join(','), () => '');
  return joined ? joined.split(',') : [];
}

const subscribeTimer = (cb: () => void) => sleepTimer.subscribe(cb);

/** The picked sleep timer length in minutes, or null for off. */
export function useSleepChoice(): number | null {
  return useSyncExternalStore(subscribeTimer, () => sleepTimer.choice(), () => null);
}

/** When the sleep timer will stop the mix (milliseconds since 1970), or null when it isn't counting down. */
export function useSleepEndTime(): number | null {
  return useSyncExternalStore(subscribeTimer, () => sleepTimer.endTime(), () => null);
}
