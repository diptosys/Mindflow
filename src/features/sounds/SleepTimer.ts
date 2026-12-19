type Listener = () => void;

/** The parts of the mix player the sleep timer needs. */
export interface TimedPlayer {
  isPlaying(): boolean;
  subscribe(listener: Listener): () => void;
  fadeOut(ms: number): Promise<void>;
  stop(): void;
}

export interface TimerClock {
  now(): number;
  setInterval(fn: () => void, ms: number): unknown;
  clearInterval(id: unknown): void;
}

const realClock: TimerClock = {
  now: () => Date.now(),
  setInterval: (fn, ms) => setInterval(fn, ms),
  clearInterval: (id) => clearInterval(id as ReturnType<typeof setInterval>),
};

/** Lengths offered on the Sounds tab, in minutes. */
export const SLEEP_LENGTHS = [15, 30, 45, 60, 90];
/** The sounds fade out over the last 30 seconds. */
export const SLEEP_FADE_MS = 30_000;
const TICK_MS = 1000;

/**
 * Stops the mix after a chosen number of minutes, fading it out over the last 30 seconds.
 * The countdown is worked out from the clock on every tick, so a late tick (for example with the
 * screen locked) still stops the mix on time or as soon as the app runs again.
 * The countdown ends whenever the mix stops, by the Stop button, the media notification or the timer itself.
 */
export class SleepTimer {
  /** The length picked on the Sounds tab, or null for off. Kept while the app runs. */
  private chosen: number | null = null;
  private endsAt: number | null = null;
  private fadeStarted = false;
  private tickId: unknown = null;
  private listeners = new Set<Listener>();

  constructor(
    private player: TimedPlayer,
    private clock: TimerClock = realClock,
  ) {
    this.player.subscribe(() => {
      if (this.endsAt !== null && !this.player.isPlaying()) this.cancel();
    });
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** The picked length in minutes, or null for off. */
  choice(): number | null {
    return this.chosen;
  }

  /** When the mix will stop, in milliseconds since 1970, or null when no countdown runs. */
  endTime(): number | null {
    return this.endsAt;
  }

  /** Picks a length (null for off). If the mix is playing, the countdown starts again from now. */
  choose(minutes: number | null): void {
    this.chosen = minutes;
    if (minutes === null) this.cancel();
    else if (this.player.isPlaying()) this.start(minutes);
    else this.emit();
  }

  /** Starts the picked countdown, if a length is picked. Call it after the mix starts playing. */
  startChosen(): void {
    if (this.chosen !== null && this.player.isPlaying()) this.start(this.chosen);
  }

  /** Ends the countdown and leaves the mix as it is. */
  cancel(): void {
    this.stopTicking();
    const changed = this.endsAt !== null;
    this.endsAt = null;
    this.fadeStarted = false;
    if (changed) this.emit();
  }

  private start(minutes: number): void {
    this.stopTicking();
    this.endsAt = this.clock.now() + minutes * 60_000;
    this.fadeStarted = false;
    this.tickId = this.clock.setInterval(() => this.tick(), TICK_MS);
    this.emit();
  }

  private tick(): void {
    if (this.endsAt === null) return;
    const left = this.endsAt - this.clock.now();
    if (left <= 0) {
      // Stopping ends the countdown through the player subscription above.
      this.player.stop();
      this.cancel();
      return;
    }
    if (left <= SLEEP_FADE_MS && !this.fadeStarted) {
      this.fadeStarted = true;
      // If something cancels the fade (like changing the mix), the tick at the end time still stops the mix.
      this.player.fadeOut(left).catch(() => undefined);
    }
  }

  private stopTicking(): void {
    if (this.tickId !== null) this.clock.clearInterval(this.tickId);
    this.tickId = null;
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }
}

/** Formats the time left as m:ss, or h:mm:ss from an hour up. */
export function formatTimeLeft(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
