import { useSyncExternalStore } from 'react';
import { MixPlayer } from './MixPlayer';
import { soundSource } from './catalog';

/** The one mix player shared by the Sounds tab and Practice. */
export const mixPlayer = new MixPlayer(soundSource);

const subscribe = (cb: () => void) => mixPlayer.subscribe(cb);

export function useMixPlaying(): boolean {
  return useSyncExternalStore(subscribe, () => mixPlayer.isPlaying(), () => false);
}

export function useMixFailed(): string[] {
  // A string snapshot, because a new array on every call would make React re-render forever.
  const joined = useSyncExternalStore(subscribe, () => mixPlayer.failedIds().join(','), () => '');
  return joined ? joined.split(',') : [];
}
