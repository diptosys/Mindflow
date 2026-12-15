import {
  startTimer, pauseTimer, resumeTimer, isPaused, elapsedMs, remainingMs, isFinished, endsAt,
  breathPhase, circleScale, guideStepIndex, shouldSave, toSession, formatClock, lateByMs,
} from './timer';

const T0 = Date.UTC(2026, 11, 15, 7, 0, 0);

describe('timer', () => {
  it('counts down from the planned length', () => {
    const s = startTimer(T0, 10);
    expect(remainingMs(s, T0)).toBe(600_000);
    expect(remainingMs(s, T0 + 60_000)).toBe(540_000);
  });

  it('does not count paused time', () => {
    let s = startTimer(T0, 10);
    s = pauseTimer(s, T0 + 60_000);
    expect(isPaused(s)).toBe(true);
    expect(elapsedMs(s, T0 + 300_000)).toBe(60_000);
    s = resumeTimer(s, T0 + 300_000);
    expect(elapsedMs(s, T0 + 360_000)).toBe(120_000);
  });

  it('ignores a second pause or a resume when running', () => {
    let s = startTimer(T0, 10);
    expect(resumeTimer(s, T0 + 5)).toBe(s);
    s = pauseTimer(s, T0 + 1000);
    expect(pauseTimer(s, T0 + 2000)).toBe(s);
  });

  it('finishes and never goes below zero', () => {
    const s = startTimer(T0, 5);
    expect(isFinished(s, T0 + 299_999)).toBe(false);
    expect(isFinished(s, T0 + 300_000)).toBe(true);
    expect(remainingMs(s, T0 + 900_000)).toBe(0);
    expect(elapsedMs(s, T0 + 900_000)).toBe(300_000);
  });

  it('works out the end time', () => {
    const s = startTimer(T0, 10);
    expect(endsAt(s, T0 + 60_000)).toBe(T0 + 600_000);
  });
});

describe('breathing', () => {
  it('breathes in for 4 seconds then out for 6', () => {
    expect(breathPhase(0)).toEqual({ phase: 'in', progress: 0 });
    expect(breathPhase(2000)).toEqual({ phase: 'in', progress: 0.5 });
    expect(breathPhase(4000)).toEqual({ phase: 'out', progress: 0 });
    expect(breathPhase(7000)).toEqual({ phase: 'out', progress: 0.5 });
    expect(breathPhase(10_000)).toEqual({ phase: 'in', progress: 0 });
  });

  it('sizes the circle from 0.6 to 1.0', () => {
    expect(circleScale({ phase: 'in', progress: 0 })).toBeCloseTo(0.6);
    expect(circleScale({ phase: 'in', progress: 1 })).toBeCloseTo(1.0);
    expect(circleScale({ phase: 'out', progress: 0 })).toBeCloseTo(1.0);
    expect(circleScale({ phase: 'out', progress: 1 })).toBeCloseTo(0.6);
  });
});

describe('guide steps', () => {
  it('spreads 6 steps evenly over 12 minutes', () => {
    const planned = 12 * 60_000;
    expect(guideStepIndex(0, planned, 6)).toBe(0);
    expect(guideStepIndex(119_999, planned, 6)).toBe(0);
    expect(guideStepIndex(120_000, planned, 6)).toBe(1);
    expect(guideStepIndex(planned, planned, 6)).toBe(5);
  });

  it('returns 0 when there are no steps', () => {
    expect(guideStepIndex(1000, 60_000, 0)).toBe(0);
  });
});

describe('saving sessions', () => {
  it('saves a finished session and an early end after 1 minute, not before', () => {
    const s = startTimer(T0, 10);
    expect(shouldSave(s, T0 + 30_000, false)).toBe(false);
    expect(shouldSave(s, T0 + 60_000, false)).toBe(true);
    expect(shouldSave(s, T0 + 600_000, true)).toBe(true);
  });

  it('builds the saved session record', () => {
    const s = startTimer(T0, 10);
    expect(toSession('s1', s, T0 + 150_000, false)).toEqual({
      id: 's1',
      startedAt: '2026-12-15T07:00:00.000Z',
      plannedMinutes: 10,
      actualMinutes: 2,
      completed: false,
    });
  });
});

describe('formatClock', () => {
  it('shows minutes and seconds', () => {
    expect(formatClock(600_000)).toBe('10:00');
    expect(formatClock(545_000)).toBe('9:05');
    expect(formatClock(500)).toBe('0:01');
    expect(formatClock(-5)).toBe('0:00');
  });
});

describe('lateByMs', () => {
  it('is 0 before the end and while paused', () => {
    const s = startTimer(0, 1);
    expect(lateByMs(s, 30_000)).toBe(0);
    expect(lateByMs(pauseTimer(s, 70_000), 90_000)).toBe(0);
  });

  it('counts time past the end, allowing for pauses', () => {
    let s = startTimer(0, 1);
    s = pauseTimer(s, 10_000);
    s = resumeTimer(s, 20_000);
    expect(lateByMs(s, 70_000)).toBe(0);
    expect(lateByMs(s, 74_000)).toBe(4_000);
  });
});
