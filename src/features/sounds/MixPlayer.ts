import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { MixEntry } from '../../storage/types';

type Listener = () => void;

/**
 * Plays up to 3 looping sounds at once. One shared instance is used by the Sounds tab and by Practice.
 * `resolveSource` turns a sound id into the bundled file (a `require(...)` number), or null if unknown.
 */
export class MixPlayer {
  private players = new Map<string, AudioPlayer>();
  private volumes = new Map<string, number>();
  private failed = new Set<string>();
  private playing = false;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private lockScreenPlayer: AudioPlayer | null = null;
  private listeners = new Set<Listener>();

  constructor(private resolveSource: (soundId: string) => number | null) {}

  /** Call once at app start. Lets the mix keep playing with the screen locked on Android. */
  async init(): Promise<void> {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  isPlaying(): boolean {
    return this.playing;
  }

  failedIds(): string[] {
    return [...this.failed];
  }

  /** Makes the players match the mix: adds new sounds, removes dropped ones, sets volumes. */
  apply(mix: MixEntry[]): void {
    this.cancelFade();
    const wanted = new Set(mix.map((e) => e.soundId));
    for (const [id, player] of this.players) {
      if (!wanted.has(id)) {
        player.pause();
        player.remove();
        if (player === this.lockScreenPlayer) this.lockScreenPlayer = null;
        this.players.delete(id);
        this.volumes.delete(id);
      }
    }
    for (const id of [...this.failed]) if (!wanted.has(id)) this.failed.delete(id);
    for (const entry of mix) {
      let player = this.players.get(entry.soundId);
      if (!player && !this.failed.has(entry.soundId)) {
        player = this.create(entry.soundId) ?? undefined;
        if (player && this.playing) player.play();
      }
      if (player) {
        player.volume = entry.volume;
        this.volumes.set(entry.soundId, entry.volume);
      }
    }
    if (this.players.size === 0) this.playing = false;
    this.updateLockScreen();
    this.emit();
  }

  play(): void {
    this.cancelFade();
    if (this.players.size === 0) return;
    for (const [id, player] of this.players) {
      player.volume = this.volumes.get(id) ?? player.volume;
      player.play();
    }
    this.playing = true;
    this.updateLockScreen();
    this.emit();
  }

  stop(): void {
    this.cancelFade();
    for (const [id, player] of this.players) {
      player.pause();
      player.volume = this.volumes.get(id) ?? player.volume;
    }
    this.playing = false;
    this.updateLockScreen();
    this.emit();
  }

  /** Lowers every sound to silence over `ms`, then stops and puts the volumes back. */
  fadeOut(ms: number): Promise<void> {
    this.cancelFade();
    if (!this.playing) return Promise.resolve();
    const stepMs = 100;
    const steps = Math.max(1, Math.round(ms / stepMs));
    let step = 0;
    return new Promise((resolve) => {
      this.fadeTimer = setInterval(() => {
        step += 1;
        const factor = Math.max(0, 1 - step / steps);
        for (const [id, player] of this.players) {
          player.volume = (this.volumes.get(id) ?? 0) * factor;
        }
        if (step >= steps) {
          this.stop();
          resolve();
        }
      }, stepMs);
    });
  }

  private create(soundId: string): AudioPlayer | null {
    const source = this.resolveSource(soundId);
    if (source === null) {
      this.failed.add(soundId);
      return null;
    }
    try {
      const player = createAudioPlayer(source);
      player.loop = true;
      this.players.set(soundId, player);
      return player;
    } catch {
      this.failed.add(soundId);
      return null;
    }
  }

  /**
   * Android needs one player shown in the media notification to keep playing for more than a few minutes.
   * Only touches the lock screen when the shown player changes, because each call rebuilds Android's media session.
   */
  private updateLockScreen(): void {
    const first = this.players.values().next().value as AudioPlayer | undefined;
    const wanted = this.playing && first ? first : null;
    if (wanted === this.lockScreenPlayer) return;
    this.lockScreenPlayer?.clearLockScreenControls();
    this.lockScreenPlayer = wanted;
    wanted?.setActiveForLockScreen(true, { title: 'Mindfulness sounds' });
  }

  private cancelFade(): void {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    this.fadeTimer = null;
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }
}
