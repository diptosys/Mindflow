import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { BELL } from '../sounds/catalog';

let player: AudioPlayer | null = null;

/** Rings the bell once. Safe to call repeatedly. */
export function ringBell(): void {
  try {
    if (!player) player = createAudioPlayer(BELL.source);
    player.seekTo(0).catch(() => undefined);
    player.play();
  } catch {
    // A missing bell must never stop a session.
  }
}
