import type { MixEntry } from '../../storage/types';

export const MAX_MIX = 3;
export const DEFAULT_VOLUME = 0.7;

export interface ToggleResult {
  mix: MixEntry[];
  /** True when the sound could not be added because the mix already has 3 sounds. */
  full: boolean;
}

/** Adds the sound if it is not in the mix, removes it if it is. */
export function toggleSound(mix: MixEntry[], soundId: string): ToggleResult {
  if (mix.some((e) => e.soundId === soundId)) {
    return { mix: mix.filter((e) => e.soundId !== soundId), full: false };
  }
  if (mix.length >= MAX_MIX) return { mix, full: true };
  return { mix: [...mix, { soundId, volume: DEFAULT_VOLUME }], full: false };
}

export function setVolume(mix: MixEntry[], soundId: string, volume: number): MixEntry[] {
  const v = Math.min(Math.max(volume, 0), 1);
  return mix.map((e) => (e.soundId === soundId ? { ...e, volume: v } : e));
}

/** Drops sounds the app no longer has, e.g. after a backup from an older version. */
export function knownOnly(mix: MixEntry[], knownIds: string[]): MixEntry[] {
  return mix.filter((e) => knownIds.includes(e.soundId)).slice(0, MAX_MIX);
}
