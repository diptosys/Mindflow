import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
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
  private lockScreenSubscription: { remove: () => void } | null = null;
  /** The last `playing` value the lock-screen player reported, or null before its first report. */
  private lockScreenReported: boolean | null = null;
  /** True when the media notification stopped the mix, so its controls stay up with a Play button. */
  private pausedFromNotification = false;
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
        if (player === this.lockScreenPlayer) this.detachLockScreen();
        player.pause();
        player.remove();
        this.players.delete(id);
        this.volumes.delete(id);
      }
    }
    for (const id of [...this.failed]) if (!wanted.has(id)) this.failed.delete(id);
    for (const entry of mix) {
      let player = this.players.get(entry.soundId);
      const isNew = !player && !this.failed.has(entry.soundId);
      if (isNew) player = this.create(entry.soundId) ?? undefined;
      if (player) {
        player.volume = entry.volume;
        this.volumes.set(entry.soundId, entry.volume);
        // A sound added while the mix plays starts at its own volume, never at full volume.
        if (isNew && this.playing) player.play();
      }
    }
    if (this.players.size === 0) {
      this.playing = false;
      this.pausedFromNotification = false;
    }
    this.updateLockScreen(true);
    this.emit();
  }

  play(): void {
    this.cancelFade();
    this.pausedFromNotification = false;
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
    this.halt(false);
  }

  /** Pauses every sound. `fromNotification` keeps the media notification up, paused, so it can play the mix again. */
  private halt(fromNotification: boolean): void {
    this.cancelFade();
    this.pausedFromNotification = fromNotification;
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
    if (!this.playing) {
      // Already paused from the media notification: the mix is over, so take the notification down too.
      if (this.pausedFromNotification) this.stop();
      return Promise.resolve();
    }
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
   * The notification's Pause and Play reach only that one player, so the mix listens to it and follows.
   * `seedFromPlayer` starts from the player's current state; use it only when the mix itself has not
   * just paused or played that player, because a late update from such a call would look like a change.
   */
  private updateLockScreen(seedFromPlayer = false): void {
    const first = this.players.values().next().value as AudioPlayer | undefined;
    const wanted = (this.playing || this.pausedFromNotification) && first ? first : null;
    if (wanted === this.lockScreenPlayer) return;
    this.lockScreenPlayer?.clearLockScreenControls();
    this.detachLockScreen();
    if (!wanted) return;
    this.lockScreenPlayer = wanted;
    this.lockScreenReported = seedFromPlayer ? wanted.playing === true : null;
    this.lockScreenSubscription = wanted.addListener('playbackStatusUpdate', (status) =>
      this.onLockScreenStatus(wanted, status),
    );
    wanted.setActiveForLockScreen(true, { title: 'Mindflow sounds' });
  }

  private detachLockScreen(): void {
    this.lockScreenSubscription?.remove();
    this.lockScreenSubscription = null;
    this.lockScreenPlayer = null;
    this.lockScreenReported = null;
  }

  /**
   * Acts only on a change the player reports after it has been seen playing, so loading updates
   * (which say "not playing" before the sound starts) and the echo of the mix's own pause before
   * the subscription was renewed are ignored.
   */
  private onLockScreenStatus(player: AudioPlayer, status: AudioStatus): void {
    if (player !== this.lockScreenPlayer) return;
    // The website's status update guesses "not playing" whenever the time reads 0 or data is still loading,
    // which happens each time a loop starts over. The player's own flag stays true until it is really paused.
    const nowPlaying = status.playing || player.playing === true;
    const before = this.lockScreenReported;
    this.lockScreenReported = nowPlaying;
    if (before === null || before === nowPlaying) return;
    if (!nowPlaying && this.playing) this.halt(true);
    else if (nowPlaying && !this.playing) this.play();
  }

  private cancelFade(): void {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    this.fadeTimer = null;
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }
}
