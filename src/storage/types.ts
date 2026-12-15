export type ThemeChoice = 'system' | 'light' | 'dark';
/** Day the week starts on, using JavaScript's numbering: 0 = Sunday, 1 = Monday, 6 = Saturday. */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type GoalKind = 'practiceMinutes' | 'practiceSessions' | 'custom';
export type Period = 'daily' | 'weekly' | 'monthly';

export interface Profile {
  name: string;
}

export interface Settings {
  theme: ThemeChoice;
  weekStart: WeekStart;
  defaultLength: number;
  bellsOn: boolean;
  guideDefault: boolean;
  endBellNoticeShown: boolean;
}

export interface Goal {
  id: string;
  kind: GoalKind;
  title: string;
  target: number;
  period: Period;
  paused: boolean;
  createdAt: string;
}

export interface Tick {
  goalId: string;
  time: string;
}

export interface Session {
  id: string;
  startedAt: string;
  plannedMinutes: number;
  actualMinutes: number;
  completed: boolean;
}

export interface MixEntry {
  soundId: string;
  volume: number;
}

export interface AppData {
  profile: Profile;
  settings: Settings;
  goals: Goal[];
  ticks: Tick[];
  sessions: Session[];
  lastMix: MixEntry[];
}
