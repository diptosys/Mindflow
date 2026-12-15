import type { Session } from '../../storage/types';

/** All times are milliseconds since 1970 (Date.now()). Time is always worked out from these, never by counting ticks. */
export interface TimerState {
  startedAt: number;
  plannedMs: number;
  pausedAt: number | null;
  pausedTotalMs: number;
}

export const BREATHE_IN_MS = 4000;
export const BREATHE_OUT_MS = 6000;
export const MIN_COUNTED_MS = 60_000;

export function startTimer(now: number, plannedMinutes: number): TimerState {
  return { startedAt: now, plannedMs: plannedMinutes * 60_000, pausedAt: null, pausedTotalMs: 0 };
}

export function pauseTimer(s: TimerState, now: number): TimerState {
  return s.pausedAt === null ? { ...s, pausedAt: now } : s;
}

export function resumeTimer(s: TimerState, now: number): TimerState {
  if (s.pausedAt === null) return s;
  return { ...s, pausedAt: null, pausedTotalMs: s.pausedTotalMs + (now - s.pausedAt) };
}

export function isPaused(s: TimerState): boolean {
  return s.pausedAt !== null;
}

/** Practice time so far, not counting pauses, never more than the planned length. */
export function elapsedMs(s: TimerState, now: number): number {
  const until = s.pausedAt ?? now;
  const raw = until - s.startedAt - s.pausedTotalMs;
  return Math.min(Math.max(raw, 0), s.plannedMs);
}

export function remainingMs(s: TimerState, now: number): number {
  return s.plannedMs - elapsedMs(s, now);
}

export function isFinished(s: TimerState, now: number): boolean {
  return remainingMs(s, now) <= 0;
}

/** When the session will end, if nothing is paused from now on. */
export function endsAt(s: TimerState, now: number): number {
  return now + remainingMs(s, now);
}

export interface BreathPhase {
  phase: 'in' | 'out';
  /** 0 at the start of the phase, 1 at its end. */
  progress: number;
}

export function breathPhase(elapsed: number): BreathPhase {
  const cycle = BREATHE_IN_MS + BREATHE_OUT_MS;
  const t = ((elapsed % cycle) + cycle) % cycle;
  if (t < BREATHE_IN_MS) return { phase: 'in', progress: t / BREATHE_IN_MS };
  return { phase: 'out', progress: (t - BREATHE_IN_MS) / BREATHE_OUT_MS };
}

/** Circle size from 0.6 (empty lungs) to 1.0 (full), eased so it slows at both ends. */
export function circleScale(b: BreathPhase): number {
  const eased = (1 - Math.cos(Math.PI * b.progress)) / 2;
  const fill = b.phase === 'in' ? eased : 1 - eased;
  return 0.6 + 0.4 * fill;
}

/** Which guide step to show: steps are spread evenly across the session. */
export function guideStepIndex(elapsed: number, plannedMs: number, stepCount: number): number {
  if (stepCount <= 0 || plannedMs <= 0) return 0;
  const i = Math.floor((elapsed / plannedMs) * stepCount);
  return Math.min(Math.max(i, 0), stepCount - 1);
}

/** A session is saved if it finished, or if it was ended early after at least 1 minute. */
export function shouldSave(s: TimerState, now: number, completed: boolean): boolean {
  return completed || elapsedMs(s, now) >= MIN_COUNTED_MS;
}

export function toSession(id: string, s: TimerState, now: number, completed: boolean): Session {
  return {
    id,
    startedAt: new Date(s.startedAt).toISOString(),
    plannedMinutes: Math.round(s.plannedMs / 60_000),
    actualMinutes: Math.floor(elapsedMs(s, now) / 60_000),
    completed,
  };
}

/** How long after the planned end `now` is. 0 while paused or before the end. */
export function lateByMs(s: TimerState, now: number): number {
  if (s.pausedAt !== null) return 0;
  return Math.max(0, now - (s.startedAt + s.pausedTotalMs + s.plannedMs));
}

/** "9:05" style text for the time left. */
export function formatClock(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(ms, 0) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
