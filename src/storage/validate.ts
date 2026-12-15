import type { AppData } from './types';

const isObj = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string';
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isBool = (x: unknown): x is boolean => typeof x === 'boolean';
const oneOf = <T extends string | number>(x: unknown, values: readonly T[]): x is T =>
  values.includes(x as T);

function isSettings(x: unknown): boolean {
  return (
    isObj(x) &&
    oneOf(x.theme, ['system', 'light', 'dark'] as const) &&
    oneOf(x.weekStart, [0, 1, 2, 3, 4, 5, 6] as const) &&
    isNum(x.defaultLength) &&
    x.defaultLength >= 1 &&
    x.defaultLength <= 60 &&
    isBool(x.bellsOn) &&
    isBool(x.guideDefault) &&
    isBool(x.endBellNoticeShown)
  );
}

function isGoal(x: unknown): boolean {
  return (
    isObj(x) &&
    isStr(x.id) &&
    oneOf(x.kind, ['practiceMinutes', 'practiceSessions', 'custom'] as const) &&
    isStr(x.title) &&
    isNum(x.target) &&
    x.target >= 1 &&
    oneOf(x.period, ['daily', 'weekly', 'monthly'] as const) &&
    isBool(x.paused) &&
    isStr(x.createdAt)
  );
}

function isTick(x: unknown): boolean {
  return isObj(x) && isStr(x.goalId) && isStr(x.time);
}

function isSession(x: unknown): boolean {
  return (
    isObj(x) &&
    isStr(x.id) &&
    isStr(x.startedAt) &&
    isNum(x.plannedMinutes) &&
    isNum(x.actualMinutes) &&
    isBool(x.completed)
  );
}

function isMixEntry(x: unknown): boolean {
  return isObj(x) && isStr(x.soundId) && isNum(x.volume) && x.volume >= 0 && x.volume <= 1;
}

/** True when x has every field of AppData with the right types. Extra keys are allowed. Used for saved data and for backup files. */
export function isAppData(x: unknown): x is AppData {
  return (
    isObj(x) &&
    isObj(x.profile) &&
    isStr(x.profile.name) &&
    isSettings(x.settings) &&
    Array.isArray(x.goals) &&
    x.goals.every(isGoal) &&
    Array.isArray(x.ticks) &&
    x.ticks.every(isTick) &&
    Array.isArray(x.sessions) &&
    x.sessions.every(isSession) &&
    Array.isArray(x.lastMix) &&
    x.lastMix.length <= 3 &&
    x.lastMix.every(isMixEntry)
  );
}
