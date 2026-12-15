import type { AppData } from './types';

export const DEFAULT_DATA: AppData = {
  profile: { name: '' },
  settings: {
    theme: 'system',
    weekStart: 1,
    defaultLength: 10,
    bellsOn: true,
    guideDefault: false,
    endBellNoticeShown: false,
  },
  goals: [],
  ticks: [],
  sessions: [],
  lastMix: [],
};

/** A fresh copy, so callers can never change the shared default object. */
export function defaultData(): AppData {
  return JSON.parse(JSON.stringify(DEFAULT_DATA)) as AppData;
}
