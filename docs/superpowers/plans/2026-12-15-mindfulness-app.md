# Mindfulness App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a free, ad-free mindfulness app for Android (APK on GitHub Releases) and the web (GitHub Pages) with four tabs: Practice, Sounds, Goals and Profile, keeping all data on the device with a backup file for moving it.

**Architecture:** One Expo (React Native) codebase in TypeScript. Expo Router gives the four tabs plus two extra screens (a running session and the goal editor). All logic lives in small, tested functions under `src/features/`; screens stay thin. All saved data is one JSON value in AsyncStorage, shared through a React context (`DataProvider`).

**Tech Stack:** Expo SDK 58 (React Native 0.88, React 19.3, TypeScript 6), Expo Router, expo-audio, expo-notifications, expo-file-system, expo-sharing, expo-document-picker, AsyncStorage, Jest with jest-expo and React Native Testing Library 14, EAS Build for Android, GitHub Actions for the website.

**Design:** `docs/superpowers/specs/2026-12-15-mindfulness-app-design.md`

## Global Constraints

- Platforms: Android (APK attached to GitHub Releases) and the web (GitHub Pages). No iPhone build, no Google Play.
- No sign-in, no server, no network calls, no ads, no analytics. All data stays on the device.
- Licence: MIT for the code. Every sound is CC0, recorded in `CREDITS.md` and in `src/features/sounds/catalog.ts`.
- Session lengths: 5, 10, 15 and 20 minutes, plus a custom length from 1 to 60 minutes. The last length used is preselected.
- Breathing circle: grows for 4 seconds ("Breathe in"), shrinks for 6 seconds ("Breathe out").
- A session is saved if it finishes, or if it is ended early after at least 1 minute.
- A background mix fades out over 5 seconds when a session ends.
- Up to 3 sounds play at once, each with its own volume.
- Goal periods: daily (resets at local midnight), weekly (resets on the first day of the week, Monday by default), monthly (resets on the 1st).
- Backup file name: `mindfulness-backup-YYYY-MM-DD.json`, with a header of `app`, `schemaVersion` (starting at 1) and `exportedAt`. Importing replaces everything after a confirmation.
- TypeScript `strict` mode. Run `npx tsc --noEmit` and `npm test -- --ci` before every commit.
- Add packages with `npx expo install`, so versions match Expo SDK 58.
- Android package name is `com.mindfulness.dev` until the final name is chosen (Task 15). It can't change after the first public release.

## How this plan was checked

Every code file in this plan was run before the plan was written: the tests pass in a fresh Expo SDK 58 project made from the same template, `npx tsc --noEmit` is clean, and `npx expo export --platform web` builds. What can't be checked without a phone is listed in each task's manual checklist.

## Who does what

Claude Code runs every command and writes every file. Dipto's steps are marked **Dipto:** and are the ones that need a person: signing in to Expo and GitHub, choosing sound files, installing builds on the phone and trying each feature.

## Before you start

- [ ] The current Node.js LTS release and npm installed.
- [ ] **Dipto:** a free Expo account (expo.dev) for EAS Build, and a GitHub account.
- [ ] **Dipto:** an Android phone with "Install unknown apps" allowed for the browser or file manager used to open the APK.
- [ ] The repository folder `mindfulness-app` holds `docs/superpowers/` with the design and this plan.

## Files

```
app/                         routes (Expo Router)
  _layout.tsx                root: data provider, sound setup, stack of screens
  (tabs)/_layout.tsx         tab bar
  (tabs)/index.tsx           Practice tab (start screen)
  (tabs)/sounds.tsx          Sounds tab
  (tabs)/goals.tsx           Goals tab
  (tabs)/profile.tsx         Profile tab
  session.tsx                running session and "Well done"
  goal-edit.tsx              add or edit a goal
src/
  config.ts                  app name, repository and support links
  storage/                   types, defaults, validation, load and save, DataProvider, ids
  theme/colors.ts            light and dark colours
  ui/                        shared components, dialogs
  features/practice/         timer maths, minutes, bells, end-bell notification, clock hook
  features/sounds/           catalog, mix rules, MixPlayer, shared player, start-up loader
  features/goals/            periods, progress, labels, goal form
  features/backup/           backup file format, export and import
assets/guide/steps.ts        written guide text
assets/sounds/*.wav          looping sounds (CC0)
assets/bells/bell.wav        bell (CC0)
scripts/make-loop.sh         turns a downloaded sound into a clean loop
test/                        screen tests and test helpers
```

---

### Task 1: Create the project

**Files:**
- Create: the Expo template files (`package.json`, `app.json`, `tsconfig.json`, `assets/`, `AGENTS.md`, `.gitignore`)
- Create: `jest.config.js`, `jest.setup.js`, `test/audioFileStub.js`, `test/mockExpoAudio.js`, `CLAUDE.md`
- Replace: `LICENSE`, `app.json`, `tsconfig.json`
- Delete: `App.tsx`, `index.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: an Expo SDK 58 project with every package the app needs, Jest configured with `jest-expo`, and `expo-audio` replaced by a stand-in in every test.

- [ ] **Step 1: Create the Expo project beside the docs**

The template can't be created in a folder that already has files, so create it in a temporary folder and move it in. Run from the repository root (`mindfulness-app/`):

```bash
npx create-expo-app@latest expo-tmp --template blank-typescript --no-install
rm -rf expo-tmp/.git
cp -R expo-tmp/. .
rm -rf expo-tmp
rm App.tsx index.ts
npm install
```

Expected: `package.json` lists `"expo": "~58.1.3"`, `"react-native": "0.88.2"` and `"typescript": "~6.0.3"` (patch numbers may be newer). The template also adds `AGENTS.md` with Expo's own guidance for coding agents; keep it.

- [ ] **Step 2: Install the app's packages**

```bash
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-system-ui react-native-web react-dom @react-native-async-storage/async-storage expo-audio expo-notifications expo-file-system expo-sharing expo-document-picker @react-native-community/slider @expo/vector-icons expo-dev-client
npx expo install jest-expo jest @types/jest @testing-library/react-native -- --save-dev
npm pkg set main=expo-router/entry
npm pkg set scripts.test=jest
```

Expected: `npx expo install` picks versions that match SDK 58, for example `@react-native-async-storage/async-storage` 2.2.0 and `@testing-library/react-native` 14.1.x. `jest-expo` may land under `dependencies` instead of `devDependencies`; that works the same. `"main"` in `package.json` is now `expo-router/entry`.

- [ ] **Step 3: Write `app.json`**

Replace the whole file. `baseUrl` must be `/` followed by the GitHub repository name; change it in Task 15 if the repository gets another name.

`app.json`:

```json
{
  "expo": {
    "name": "Mindfulness",
    "slug": "mindfulness-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false,
      "package": "com.mindfulness.dev"
    },
    "web": {
      "favicon": "./assets/favicon.png",
      "output": "single"
    },
    "plugins": [
      "expo-router",
      "expo-status-bar",
      [
        "expo-audio",
        {
          "enableBackgroundPlayback": true
        }
      ],
      "expo-sharing"
    ],
    "scheme": "mindfulness",
    "experiments": {
      "baseUrl": "/mindfulness-app"
    }
  }
}
```

- [ ] **Step 4: Turn on Jest's types in `tsconfig.json`**

TypeScript 6 no longer loads every `@types` package by itself, so list the two the tests need.

`tsconfig.json`:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "types": ["jest", "node"]
  }
}
```

- [ ] **Step 5: Configure Jest**

`jest.config.js`:

```js
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(mp3|wav|m4a|ogg)$': '<rootDir>/test/audioFileStub.js',
  },
};
```

`jest.setup.js`:

```js
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-audio', () => require('./test/mockExpoAudio'));
```

`test/audioFileStub.js`:

```js
module.exports = 1;
```

`test/mockExpoAudio.js`:

```js
// A stand-in for expo-audio in tests, which have no sound hardware.
module.exports = {
  setAudioModeAsync: jest.fn(async () => undefined),
  createAudioPlayer: jest.fn(() => ({
    loop: false,
    volume: 1,
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
    seekTo: jest.fn(async () => undefined),
    setActiveForLockScreen: jest.fn(),
    clearLockScreenControls: jest.fn(),
  })),
};
```

- [ ] **Step 6: Write the project rules and the licence**

`CLAUDE.md`:

```markdown
# Mindfulness app: rules for Claude Code

@AGENTS.md

## Project rules

- The design is in `docs/superpowers/specs/2026-12-15-mindfulness-app-design.md` and the build plan in `docs/superpowers/plans/2026-12-15-mindfulness-app.md`. Follow the plan task by task.
- TypeScript only, with `strict` on. No `any` in app code (tests may use it for mocks).
- Routes live in `app/` at the project root, not `src/app/` (this overrides AGENTS.md). Everything else lives in `src/`:
  - `src/features/<feature>/` holds a feature's logic and its tests (`*.test.ts` next to the file).
  - `src/storage/` is the only code that reads or writes saved data.
  - `src/ui/` and `src/theme/` hold shared components and colours.
- Logic goes in plain functions in `src/features/`, with tests. Screens stay thin.
- Run `npx tsc --noEmit` and `npm test -- --ci` before every commit. Both must pass.
- No network calls, no ads, no analytics, no sign-in. All data stays on the device.
- Every sound file needs a CC0 licence, recorded in `CREDITS.md` and in `src/features/sounds/catalog.ts`.
- Never commit signing keys, keystores or credentials.
- Use `npx expo install <package>` to add packages, so versions match Expo SDK 58.
```

`LICENSE`:

```
MIT License

Copyright (c) 2026 YOUR FULL NAME

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

**Dipto:** replace `YOUR FULL NAME` in `LICENSE` with the name to show as the copyright holder.

- [ ] **Step 7: Check that everything is in place**

Run: `npx tsc --noEmit`
Expected: no output (there is no app code yet).

Run: `npm test -- --ci --passWithNoTests`
Expected: `No tests found, exiting with code 0`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "Create the Expo project with routing, audio, storage and test setup"
```

---

### Task 2: Saved data

**Files:**
- Create: `src/storage/types.ts`, `src/storage/defaults.ts`, `src/storage/ids.ts`
- Create: `src/storage/validate.ts`, test `src/storage/validate.test.ts`
- Create: `src/storage/store.ts`, test `src/storage/store.test.ts`

**Interfaces:**
- Consumes: AsyncStorage (mocked in tests by `jest.setup.js`).
- Produces:
  - Types `AppData`, `Profile`, `Settings`, `Goal`, `Tick`, `Session`, `MixEntry`, `ThemeChoice`, `WeekStart` (0 = Sunday … 6 = Saturday), `GoalKind` (`'practiceMinutes' | 'practiceSessions' | 'custom'`), `Period` (`'daily' | 'weekly' | 'monthly'`).
  - `defaultData(): AppData` (a fresh copy each call).
  - `newId(): string`.
  - `isAppData(x: unknown): x is AppData`.
  - `STORAGE_KEY = 'mindfulness:data:v1'`, `loadData(): Promise<{ data: AppData; recovered: boolean }>`, `saveData(data: AppData): Promise<void>`.

- [ ] **Step 1: Write the types, defaults and ids**

`src/storage/types.ts`:

```ts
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
```

`src/storage/defaults.ts`:

```ts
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
```

`src/storage/ids.ts`:

```ts
/** A short id that is unique enough for one person's goals and sessions. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
```

- [ ] **Step 2: Write the failing validation test**

`src/storage/validate.test.ts`:

```ts
import { isAppData } from './validate';
import { defaultData } from './defaults';

describe('isAppData', () => {
  it('accepts the default data', () => {
    expect(isAppData(defaultData())).toBe(true);
  });

  it('accepts data with goals, ticks, sessions and a mix', () => {
    const data = defaultData();
    data.goals.push({ id: 'g1', kind: 'custom', title: 'No phone', target: 1, period: 'daily', paused: false, createdAt: '2026-12-15T08:00:00.000Z' });
    data.ticks.push({ goalId: 'g1', time: '2026-12-15T21:00:00.000Z' });
    data.sessions.push({ id: 's1', startedAt: '2026-12-15T07:00:00.000Z', plannedMinutes: 10, actualMinutes: 10, completed: true });
    data.lastMix.push({ soundId: 'rain', volume: 0.5 });
    expect(isAppData(data)).toBe(true);
  });

  it.each([
    ['null', null],
    ['a string', 'hello'],
    ['an array', []],
    ['missing settings', { ...defaultData(), settings: undefined }],
  ])('rejects %s', (_label, value) => {
    expect(isAppData(value)).toBe(false);
  });

  it('rejects a bad theme', () => {
    const data: any = defaultData();
    data.settings.theme = 'purple';
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a mix with more than 3 sounds', () => {
    const data = defaultData();
    data.lastMix = ['a', 'b', 'c', 'd'].map((soundId) => ({ soundId, volume: 0.5 }));
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a volume above 1', () => {
    const data = defaultData();
    data.lastMix = [{ soundId: 'rain', volume: 1.5 }];
    expect(isAppData(data)).toBe(false);
  });

  it('rejects a goal with target 0', () => {
    const data = defaultData();
    data.goals.push({ id: 'g1', kind: 'custom', title: 'x', target: 0, period: 'daily', paused: false, createdAt: 'x' });
    expect(isAppData(data)).toBe(false);
  });
});
```

- [ ] **Step 3: Run it to see it fail**

Run: `npx jest src/storage/validate`
Expected: FAIL, `Cannot find module './validate'`.

- [ ] **Step 4: Write the validation**

`src/storage/validate.ts`:

```ts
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

/** True when x has exactly the shape of AppData. Used for saved data and for backup files. */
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
```

- [ ] **Step 5: Run it to see it pass**

Run: `npx jest src/storage/validate`
Expected: PASS, 10 tests.

- [ ] **Step 6: Write the failing store test**

`src/storage/store.test.ts`:

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadData, saveData, STORAGE_KEY } from './store';
import { defaultData } from './defaults';

beforeEach(async () => {
  await (AsyncStorage as any).clear();
});

describe('store', () => {
  it('returns defaults when nothing is saved', async () => {
    const result = await loadData();
    expect(result).toEqual({ data: defaultData(), recovered: false });
  });

  it('loads what was saved', async () => {
    const data = defaultData();
    data.profile.name = 'Dipto';
    await saveData(data);
    const result = await loadData();
    expect(result.recovered).toBe(false);
    expect(result.data.profile.name).toBe('Dipto');
  });

  it('recovers with defaults when saved data is not JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{not json');
    const result = await loadData();
    expect(result).toEqual({ data: defaultData(), recovered: true });
  });

  it('recovers with defaults when saved data has the wrong shape', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ hello: 'world' }));
    const result = await loadData();
    expect(result.recovered).toBe(true);
  });
});
```

- [ ] **Step 7: Run it to see it fail**

Run: `npx jest src/storage/store`
Expected: FAIL, `Cannot find module './store'`.

- [ ] **Step 8: Write load and save**

`src/storage/store.ts`:

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData } from './types';
import { defaultData } from './defaults';
import { isAppData } from './validate';

export const STORAGE_KEY = 'mindfulness:data:v1';

export interface LoadResult {
  data: AppData;
  /** True when saved data existed but could not be read, so defaults were used instead. */
  recovered: boolean;
}

export async function loadData(): Promise<LoadResult> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(STORAGE_KEY);
  } catch {
    return { data: defaultData(), recovered: true };
  }
  if (raw === null) return { data: defaultData(), recovered: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isAppData(parsed)) return { data: parsed, recovered: false };
  } catch {
    // fall through to recovery
  }
  return { data: defaultData(), recovered: true };
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
```

- [ ] **Step 9: Run the tests and the type check**

Run: `npx jest src/storage && npx tsc --noEmit`
Expected: PASS, 14 tests, and no type errors.

- [ ] **Step 10: Commit**

```bash
git add src/storage
git commit -m "Add saved data types, validation, and load and save"
```

---

### Task 3: App shell: theme, shared pieces and tabs

**Files:**
- Create: `src/ui/dialog.ts`, `src/storage/DataProvider.tsx`, `src/theme/colors.ts`, `src/ui/components.tsx`
- Create: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`
- Create (placeholders, replaced in later tasks): `app/(tabs)/index.tsx`, `app/(tabs)/sounds.tsx`, `app/(tabs)/goals.tsx`, `app/(tabs)/profile.tsx`
- Test: `test/shell.test.tsx`

**Interfaces:**
- Consumes: `loadData`, `saveData`, `defaultData`, `AppData` (Task 2).
- Produces:
  - `notify(title, message): void` and `confirm(title, message, confirmLabel): Promise<boolean>`, which also work on the web.
  - `DataProvider` and `useAppData(): { data: AppData; update(fn: (prev: AppData) => AppData): void; replaceAll(data: AppData): void }`. Always build the new value from `prev`.
  - `useColors(): Palette` and `useIsDark(): boolean`, where `Palette` has `background, card, text, muted, accent, accentText, border, danger, track`.
  - Components `Screen({ scroll? })`, `Title`, `Heading`, `Body({ muted? })`, `Card`, `Button({ label, onPress, kind?: 'primary' | 'secondary' | 'danger', disabled? })`, `Choice<T>({ options, value, onChange })`, `Row({ label })`, `ProgressBar({ value })` (0 to 1).

- [ ] **Step 1: Write the failing shell test**

`test/shell.test.tsx`:

```tsx
import { renderRouter, screen } from 'expo-router/testing-library';

describe('app shell', () => {
  it('opens with all four tabs', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    for (const tab of ['Practice', 'Sounds', 'Goals', 'Profile']) {
      expect(await screen.findAllByText(tab)).not.toHaveLength(0);
    }
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/shell`
Expected: FAIL, because there are no routes in `app/` yet.

- [ ] **Step 3: Write the dialogs, data provider and colours**

React Native's `Alert` does nothing on the web, so `dialog.ts` uses the browser's own dialogs there.

`src/ui/dialog.ts`:

```ts
import { Alert, Platform } from 'react-native';

/** Shows a message. React Native's Alert does nothing on the web, so the browser's own dialog is used there. */
export function notify(title: string, message: string): void {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

/** Asks a yes or no question. Resolves true only if the person chose `confirmLabel`. */
export function confirm(title: string, message: string, confirmLabel: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
```

`src/storage/DataProvider.tsx`:

```tsx
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { AppData } from './types';
import { defaultData } from './defaults';
import { loadData, saveData } from './store';
import { notify } from '../ui/dialog';

interface DataContextValue {
  data: AppData;
  /** Changes the data and saves it. Always build the new value from `prev`, never from an older render's data. */
  update: (fn: (prev: AppData) => AppData) => void;
  /** Replaces everything, used by backup import. */
  replaceAll: (data: AppData) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [loaded, setLoaded] = useState(false);
  const pendingSave = useRef<AppData | null>(null);

  useEffect(() => {
    let alive = true;
    loadData().then((result) => {
      if (!alive) return;
      setData(result.data);
      setLoaded(true);
      if (result.recovered) {
        notify(
          "Your saved data couldn't be read",
          'The app has started fresh. If you have a backup file, you can import it from the Profile tab.',
        );
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  // Saves only after a change made through update or replaceAll, so unreadable saved data is
  // not overwritten until the person does something.
  useEffect(() => {
    const next = pendingSave.current;
    if (next === null) return;
    pendingSave.current = null;
    saveData(next).catch(() => {
      notify("Couldn't save", 'Your last change may not be kept. Please try again.');
    });
  }, [data]);

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      pendingSave.current = next;
      return next;
    });
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    pendingSave.current = next;
    setData(next);
  }, []);

  const value = useMemo(() => ({ data, update, replaceAll }), [data, update, replaceAll]);

  if (!loaded) return null;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useAppData must be used inside DataProvider');
  return ctx;
}
```

`src/theme/colors.ts`:

```ts
import { useColorScheme } from 'react-native';
import { useAppData } from '../storage/DataProvider';

export interface Palette {
  background: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  danger: string;
  track: string;
}

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#F7F5F0',
    card: '#FFFFFF',
    text: '#1F2A2E',
    muted: '#5F6B6E',
    accent: '#3E7C6F',
    accentText: '#FFFFFF',
    border: '#E2DED5',
    danger: '#B3412F',
    track: '#E6EFEC',
  },
  dark: {
    background: '#121816',
    card: '#1C2421',
    text: '#E8EEEC',
    muted: '#9AA8A4',
    accent: '#7FC2B1',
    accentText: '#0E1513',
    border: '#2C3632',
    danger: '#E0806F',
    track: '#24322E',
  },
};

export function useIsDark(): boolean {
  const scheme = useColorScheme();
  const choice = useAppData().data.settings.theme;
  return choice === 'system' ? scheme === 'dark' : choice === 'dark';
}

export function useColors(): Palette {
  return palettes[useIsDark() ? 'dark' : 'light'];
}
```

- [ ] **Step 4: Write the shared components**

`src/ui/components.tsx`:

```tsx
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '../theme/colors';

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const c = useColors();
  const inner = <View style={styles.inner}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: c.background }]}>
      {scroll ? <ScrollView contentContainerStyle={styles.scroll}>{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Title({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return <Text style={[styles.title, { color: c.text }]}>{children}</Text>;
}

export function Heading({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return <Text style={[styles.heading, { color: c.text }]}>{children}</Text>;
}

export function Body({ children, muted = false }: { children: React.ReactNode; muted?: boolean }) {
  const c = useColors();
  return <Text style={[styles.body, { color: muted ? c.muted : c.text }]}>{children}</Text>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>;
}

type ButtonKind = 'primary' | 'secondary' | 'danger';

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
}) {
  const c = useColors();
  const bg = kind === 'primary' ? c.accent : 'transparent';
  const fg = kind === 'primary' ? c.accentText : kind === 'danger' ? c.danger : c.accent;
  const border = kind === 'primary' ? c.accent : kind === 'danger' ? c.danger : c.border;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Choice<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const c = useColors();
  return (
    <View style={styles.choiceRow}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[
              styles.chip,
              { borderColor: selected ? c.accent : c.border, backgroundColor: selected ? c.accent : 'transparent' },
            ]}
          >
            <Text style={{ color: selected ? c.accentText : c.text }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.row}>
      <Text style={[styles.body, { color: c.text, flex: 1 }]}>{label}</Text>
      {children}
    </View>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const c = useColors();
  const pct = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[styles.track, { backgroundColor: c.track }]}
    >
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: c.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1 },
  inner: { flex: 1, padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '600' },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  button: { borderWidth: 1, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
});
```

- [ ] **Step 5: Write the layouts and placeholder tabs**

`app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';

function AppStack() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
```

`app/(tabs)/_layout.tsx`:

```tsx
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../../src/theme/colors';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Tab icon. The tab bar passes our own palette colours, which are always plain strings. */
function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} size={size} color={typeof color === 'string' ? color : undefined} />
  );
}

export default function TabLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Practice', tabBarIcon: tabIcon('leaf-outline') }} />
      <Tabs.Screen name="sounds" options={{ title: 'Sounds', tabBarIcon: tabIcon('musical-notes-outline') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: tabIcon('flag-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('person-circle-outline') }} />
    </Tabs>
  );
}
```

`app/(tabs)/index.tsx`:

```tsx
import { Body, Screen, Title } from '../../src/ui/components';

// Placeholder until the Practice task replaces this screen.
export default function PracticeScreen() {
  return (
    <Screen>
      <Title>Practice</Title>
      <Body muted>Coming soon.</Body>
    </Screen>
  );
}
```

`app/(tabs)/sounds.tsx`:

```tsx
import { Body, Screen, Title } from '../../src/ui/components';

// Placeholder until the Sounds task replaces this screen.
export default function SoundsScreen() {
  return (
    <Screen>
      <Title>Sounds</Title>
      <Body muted>Coming soon.</Body>
    </Screen>
  );
}
```

`app/(tabs)/goals.tsx`:

```tsx
import { Body, Screen, Title } from '../../src/ui/components';

// Placeholder until the Goals task replaces this screen.
export default function GoalsScreen() {
  return (
    <Screen>
      <Title>Goals</Title>
      <Body muted>Coming soon.</Body>
    </Screen>
  );
}
```

`app/(tabs)/profile.tsx`:

```tsx
import { Body, Screen, Title } from '../../src/ui/components';

// Placeholder until the Profile task replaces this screen.
export default function ProfileScreen() {
  return (
    <Screen>
      <Title>Profile</Title>
      <Body muted>Coming soon.</Body>
    </Screen>
  );
}
```

- [ ] **Step 6: Run the tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 15 tests, and no type errors.

- [ ] **Step 7: Make the first development build**

The app uses native modules that Expo Go doesn't include, so it runs in a development build of its own.

**Dipto:** run these and follow the prompts (sign in to Expo; accept the suggested EAS project and a new Android keystore):

```bash
npx eas-cli@latest login
npx eas-cli@latest init
```

Then Claude Code writes `eas.json`:

`eas.json`:

```json
{
  "cli": {
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "release-apk": {
      "distribution": "internal",
      "autoIncrement": true,
      "android": { "buildType": "apk" }
    }
  }
}
```

**Dipto:**

```bash
npx eas-cli@latest build --profile development --platform android
```

When the build finishes, open the link it prints on the phone and install the APK. Then run `npx expo start` on the computer and open the project from the installed app (scan the QR code).

- [ ] **Step 8: Manual check on the phone and the web**

- [ ] The app opens with four tabs: Practice, Sounds, Goals, Profile.
- [ ] Each tab shows its title and "Coming soon."
- [ ] With the phone in dark mode, the app is dark.
- [ ] `npx expo start --web` opens the same four tabs in the browser.

- [ ] **Step 9: Commit**

```bash
git add app src test eas.json app.json
git commit -m "Add the app shell with theme, shared components and four tabs"
```

---

### Task 4: Sound files and credits

**Files:**
- Create: `scripts/make-loop.sh`, `CREDITS.md`, `src/features/sounds/catalog.ts`
- Create: `assets/sounds/*.wav`, `assets/bells/bell.wav`
- Modify: `.gitignore` (add `assets/source-audio/`)
- Test: `src/features/sounds/catalog.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `SoundInfo { id: string; title: string; source: number; credit: string }`, `SOUNDS: SoundInfo[]`, `BELL: { source: number; credit: string }`, `SOUND_IDS: string[]`, `soundSource(id: string): number | null`.

Sounds are WAV files (mono, 22,050 Hz) rather than MP3, because MP3 encoding adds a short silence at the start and end that is heard as a gap every time a sound loops. `make-loop.sh` also fades the last 3 seconds into the first 3, so the loop point has no click. Each loop is 60 seconds, about 2.6 MB.

- [ ] **Step 1: Write the failing catalog test**

The test checks that every credit line is filled in, says CC0, and also appears in `CREDITS.md`.

`src/features/sounds/catalog.test.ts`:

```ts
import { readFileSync } from 'fs';
import { join } from 'path';
import { BELL, SOUNDS, SOUND_IDS, soundSource } from './catalog';

const creditsFile = readFileSync(join(__dirname, '../../../CREDITS.md'), 'utf8');
const allCredits = [...SOUNDS.map((s) => s.credit), BELL.credit];

describe('sound catalog', () => {
  it('has between 1 and 8 sounds with unique ids', () => {
    expect(SOUNDS.length).toBeGreaterThanOrEqual(1);
    expect(SOUNDS.length).toBeLessThanOrEqual(8);
    expect(new Set(SOUND_IDS).size).toBe(SOUNDS.length);
  });

  it.each(allCredits)('credit is filled in, CC0 and listed in CREDITS.md: %s', (credit) => {
    expect(credit).not.toMatch(/FILE TITLE|AUTHOR|PAGE ADDRESS/);
    expect(credit).toMatch(/\bCC0\b/);
    expect(creditsFile).toContain(credit);
  });

  it('finds a sound file by id', () => {
    expect(soundSource(SOUNDS[0].id)).not.toBeNull();
    expect(soundSource('nope')).toBeNull();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest src/features/sounds/catalog`
Expected: FAIL, `Cannot find module './catalog'`.

- [ ] **Step 3: Write the loop script, the credits file and the catalog**

`scripts/make-loop.sh`:

```bash
#!/bin/sh
# Usage: sh scripts/make-loop.sh <input audio file> <output .wav> [loop length in seconds, default 60]
# Makes a mono 22,050 Hz WAV that loops without a click: the last 3 seconds fade into the first 3.
# The input must be at least the loop length plus 3 seconds long.
set -e
IN="$1"
OUT="$2"
LEN="${3:-60}"
FADE=3
FMT="aformat=sample_rates=22050:channel_layouts=mono"
ffmpeg -loglevel error -y \
  -t "$FADE" -i "$IN" \
  -ss "$FADE" -t "$((LEN - FADE))" -i "$IN" \
  -ss "$LEN" -t "$FADE" -i "$IN" \
  -filter_complex "[0:a]${FMT}[head];[1:a]${FMT}[body];[2:a]${FMT}[tail];\
[tail][head]acrossfade=d=${FADE}:c1=tri:c2=tri[join];\
[body][join]concat=n=2:v=0:a=1,loudnorm=I=-23:TP=-2[out]" \
  -map "[out]" -ar 22050 -ac 1 -c:a pcm_s16le "$OUT"
echo "Made $OUT: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") seconds"
```

`CREDITS.md`:

```markdown
# Sound credits

Every sound in this app is released under CC0 (public domain). The lines below match the credits shown in the app's Profile tab.
```

`src/features/sounds/catalog.ts`:

```ts
export interface SoundInfo {
  id: string;
  title: string;
  /** The bundled file, from require(). */
  source: number;
  /** One line for the credits: title, author, licence and the page it came from. Must also appear in CREDITS.md. */
  credit: string;
}

// Replace each credit line with the real details of the file you added (see Task 4).
// If you could not find a CC0 file for a sound, delete its entry and its file.
export const SOUNDS: SoundInfo[] = [
  {
    id: 'breeze',
    title: 'Cool breeze',
    source: require('../../../assets/sounds/breeze.wav'),
    credit: 'Cool breeze: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'birds',
    title: 'Birds chirping',
    source: require('../../../assets/sounds/birds.wav'),
    credit: 'Birds chirping: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'rain',
    title: 'Soft rain',
    source: require('../../../assets/sounds/rain.wav'),
    credit: 'Soft rain: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'stream',
    title: 'Flowing stream',
    source: require('../../../assets/sounds/stream.wav'),
    credit: 'Flowing stream: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'chimes',
    title: 'Wind chimes',
    source: require('../../../assets/sounds/chimes.wav'),
    credit: 'Wind chimes: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
  {
    id: 'chant',
    title: 'Gentle chant',
    source: require('../../../assets/sounds/chant.wav'),
    credit: 'Gentle chant: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
  },
];

export const BELL = {
  source: require('../../../assets/bells/bell.wav') as number,
  credit: 'Bell: "FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS',
};

export const SOUND_IDS: string[] = SOUNDS.map((s) => s.id);

export function soundSource(id: string): number | null {
  return SOUNDS.find((s) => s.id === id)?.source ?? null;
}
```

Add one line to `.gitignore`, so the original downloads stay out of the repository:

```
assets/source-audio/
```

- [ ] **Step 4: Find the sound files**

**Dipto:** on freesound.org (a free account is needed to download), search for each sound below and filter by the licence "Creative Commons 0". Pick recordings at least 63 seconds long without voices, traffic or sudden noises, and a bell or singing bowl of 2 to 6 seconds. Save each download into `assets/source-audio/` with these names (keep the file's own extension, for example `.wav` or `.flac`):

| id | Title in the app | Search for |
| --- | --- | --- |
| `breeze` | Cool breeze | gentle wind |
| `birds` | Birds chirping | birdsong morning |
| `rain` | Soft rain | light rain |
| `stream` | Flowing stream | stream water |
| `chimes` | Wind chimes | wind chimes |
| `chant` | Gentle chant | chant drone (choose one with no words, or skip it) |
| bell | (start and end bell) | singing bowl or meditation bell |

For each file, send Claude Code its page address, its title and its author's name as shown on the page. If no CC0 file fits for a sound, say so; that sound is left out.

- [ ] **Step 5: Turn the downloads into loops and the bell**

Check that ffmpeg is installed: `ffmpeg -version` prints a version. If not, install it (on macOS `brew install ffmpeg`, on Ubuntu `sudo apt install ffmpeg`, on Windows `winget install ffmpeg`).

For each sound (replace `rain` and the extension with each file's own):

```bash
mkdir -p assets/sounds
sh scripts/make-loop.sh assets/source-audio/rain.wav assets/sounds/rain.wav 60
```

Expected: `Made assets/sounds/rain.wav: 60.000000 seconds`.

For the bell:

```bash
mkdir -p assets/bells
ffmpeg -loglevel error -y -i assets/source-audio/bell.wav -t 6 -af "afade=t=out:st=4:d=2,loudnorm=I=-16:TP=-1" -ar 44100 -ac 1 -c:a pcm_s16le assets/bells/bell.wav
```

If a sound was left out, delete its entry from `SOUNDS` in `catalog.ts`.

- [ ] **Step 6: Fill in the credits**

In `catalog.ts`, replace each `"FILE TITLE" by AUTHOR, CC0, PAGE ADDRESS` with the real details, keeping the sound's title in front, for example:

```
Soft rain: "Light rain on leaves" by Jane Doe, CC0, https://freesound.org/people/janedoe/sounds/123456/
```

Then add every credit line, exactly as written in `catalog.ts`, to the end of `CREDITS.md` as a list item (`- ` followed by the line), the bell's line included.

- [ ] **Step 7: Run the test to see it pass**

Run: `npx jest src/features/sounds/catalog`
Expected: PASS, 9 tests with all six sounds (fewer if a sound was left out).

- [ ] **Step 8: Listen to each loop**

**Dipto:** open each file in `assets/sounds/` in a music player set to repeat one track, and listen across the loop point (the end of the minute). There should be no click or jump. If one has a click, try another stretch of the recording by trimming its start first: `ffmpeg -i in.wav -ss 20 cut.wav`, then run `make-loop.sh` on `cut.wav`.

- [ ] **Step 9: Commit**

```bash
git add .gitignore scripts CREDITS.md assets/sounds assets/bells src/features/sounds
git commit -m "Add CC0 sounds, the bell and their credits"
```

---

### Task 5: Practice timer logic

**Files:**
- Create: `src/features/practice/timer.ts`, test `src/features/practice/timer.test.ts`
- Create: `src/features/practice/minutes.ts`, test `src/features/practice/minutes.test.ts`
- Create: `assets/guide/steps.ts`

**Interfaces:**
- Consumes: `Session` (Task 2).
- Produces:
  - `TimerState { startedAt: number; plannedMs: number; pausedAt: number | null; pausedTotalMs: number }` (all times are `Date.now()` milliseconds).
  - `BREATHE_IN_MS = 4000`, `BREATHE_OUT_MS = 6000`, `MIN_COUNTED_MS = 60000`.
  - `startTimer(now, plannedMinutes)`, `pauseTimer(s, now)`, `resumeTimer(s, now)`, `isPaused(s)`, `elapsedMs(s, now)`, `remainingMs(s, now)`, `isFinished(s, now)`, `endsAt(s, now)`, `lateByMs(s, now)`.
  - `breathPhase(elapsed): { phase: 'in' | 'out'; progress: number }`, `circleScale(b): number` (0.6 to 1.0), `guideStepIndex(elapsed, plannedMs, stepCount): number`.
  - `shouldSave(s, now, completed): boolean`, `toSession(id, s, now, completed): Session`, `formatClock(ms): string` ("9:05").
  - `parseMinutes(text): number | null` (whole minutes 1 to 60), `minutesToday(sessions, now): number`.
  - `GUIDE_STEPS: string[]` (6 steps).

- [ ] **Step 1: Write the failing timer test**

`src/features/practice/timer.test.ts`:

```ts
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
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest src/features/practice/timer`
Expected: FAIL, `Cannot find module './timer'`.

- [ ] **Step 3: Write the timer**

Time is always worked out from the start time and the paused total, never by counting ticks, so the clock stays right after the app has been in the background.

`src/features/practice/timer.ts`:

```ts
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
```

- [ ] **Step 4: Run it to see it pass**

Run: `npx jest src/features/practice/timer`
Expected: PASS, 14 tests.

- [ ] **Step 5: Write the failing minutes test**

`src/features/practice/minutes.test.ts`:

```ts
import { minutesToday, parseMinutes } from './minutes';

describe('parseMinutes', () => {
  it('accepts whole minutes from 1 to 60', () => {
    expect(parseMinutes('1')).toBe(1);
    expect(parseMinutes(' 25 ')).toBe(25);
    expect(parseMinutes('60')).toBe(60);
  });

  it('rejects anything else', () => {
    expect(parseMinutes('')).toBeNull();
    expect(parseMinutes('0')).toBeNull();
    expect(parseMinutes('61')).toBeNull();
    expect(parseMinutes('2.5')).toBeNull();
    expect(parseMinutes('-3')).toBeNull();
    expect(parseMinutes('ten')).toBeNull();
    expect(parseMinutes('100')).toBeNull();
  });
});

describe('minutesToday', () => {
  const now = new Date(2026, 11, 15, 20, 0);
  const at = (d: number, h: number) => new Date(2026, 11, d, h, 0).toISOString();

  it('adds up only sessions that started today', () => {
    const sessions = [
      { startedAt: at(15, 7), actualMinutes: 10 },
      { startedAt: at(15, 19), actualMinutes: 5 },
      { startedAt: at(14, 23), actualMinutes: 20 },
      { startedAt: at(16, 0), actualMinutes: 15 },
    ];
    expect(minutesToday(sessions, now)).toBe(15);
  });

  it('is 0 with no sessions', () => {
    expect(minutesToday([], now)).toBe(0);
  });
});
```

- [ ] **Step 6: Run it to see it fail**

Run: `npx jest src/features/practice/minutes`
Expected: FAIL, `Cannot find module './minutes'`.

- [ ] **Step 7: Write the minutes helpers and the guide text**

`src/features/practice/minutes.ts`:

```ts
/** Reads a custom length: whole minutes from 1 to 60, or null for anything else. */
export function parseMinutes(text: string): number | null {
  const t = text.trim();
  if (!/^\d{1,2}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= 60 ? n : null;
}

/** Minutes practised today, from saved sessions, in the phone's local time. */
export function minutesToday(sessions: { startedAt: string; actualMinutes: number }[], now: Date): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return sessions
    .filter((s) => {
      const t = new Date(s.startedAt).getTime();
      return t >= start && t < end;
    })
    .reduce((sum, s) => sum + s.actualMinutes, 0);
}
```

`assets/guide/steps.ts`:

```ts
/** The written guide. Steps are shown one at a time, spread evenly across the session. */
export const GUIDE_STEPS: string[] = [
  'Settle into a comfortable position. Let your eyes close, or rest them softly on one spot.',
  'Notice the feeling of your breath as it comes in and goes out.',
  'When your mind wanders, that is fine. Gently bring your attention back to the breath.',
  'Notice the sounds around you, near and far, without judging them.',
  'Feel your body: your feet, your hands, your shoulders. Let them soften.',
  'Before you finish, take one slow breath and notice how you feel now.',
];
```

- [ ] **Step 8: Run the tests in two time zones and the type check**

Day boundaries depend on the phone's time zone, so check one zone ahead of UTC and one behind (on Windows, use Git Bash for the `TZ=` form).

Run: `TZ=Asia/Dhaka npx jest src/features/practice && TZ=America/New_York npx jest src/features/practice && npx tsc --noEmit`
Expected: PASS twice, 18 tests each time, and no type errors.

- [ ] **Step 9: Commit**

```bash
git add src/features/practice assets/guide
git commit -m "Add practice timer, breathing and minutes logic"
```

---

### Task 6: Mix rules and the mix player

**Files:**
- Create: `src/features/sounds/mix.ts`, test `src/features/sounds/mix.test.ts`
- Create: `src/features/sounds/MixPlayer.ts`, test `src/features/sounds/MixPlayer.test.ts`

**Interfaces:**
- Consumes: `MixEntry` (Task 2); `createAudioPlayer`, `setAudioModeAsync` and `AudioPlayer` from `expo-audio`.
- Produces:
  - `MAX_MIX = 3`, `DEFAULT_VOLUME = 0.7`, `toggleSound(mix, soundId): { mix: MixEntry[]; full: boolean }`, `setVolume(mix, soundId, volume): MixEntry[]` (clamped 0 to 1), `knownOnly(mix, knownIds): MixEntry[]`.
  - `class MixPlayer(resolveSource: (soundId: string) => number | null)` with `init(): Promise<void>`, `subscribe(listener): () => void`, `isPlaying(): boolean`, `failedIds(): string[]`, `apply(mix)`, `play()`, `stop()`, `fadeOut(ms): Promise<void>`.

On Android, background audio stops after about 3 minutes unless one player is shown on the lock screen, so `MixPlayer` calls `setActiveForLockScreen` on the first player while the mix plays. Lock-screen controls need the audio mode `interruptionMode: 'doNotMix'`, which `init()` sets.

- [ ] **Step 1: Write the failing mix test**

`src/features/sounds/mix.test.ts`:

```ts
import { toggleSound, setVolume, knownOnly, MAX_MIX, DEFAULT_VOLUME } from './mix';

describe('toggleSound', () => {
  it('adds a sound at the default volume', () => {
    expect(toggleSound([], 'rain')).toEqual({ mix: [{ soundId: 'rain', volume: DEFAULT_VOLUME }], full: false });
  });

  it('removes a sound that is already in the mix', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'birds', volume: 0.5 }];
    expect(toggleSound(mix, 'rain').mix).toEqual([{ soundId: 'birds', volume: 0.5 }]);
  });

  it(`refuses a fourth sound when ${MAX_MIX} are playing`, () => {
    const mix = ['a', 'b', 'c'].map((soundId) => ({ soundId, volume: 0.5 }));
    const result = toggleSound(mix, 'd');
    expect(result.full).toBe(true);
    expect(result.mix).toBe(mix);
  });

  it('still removes a sound when the mix is full', () => {
    const mix = ['a', 'b', 'c'].map((soundId) => ({ soundId, volume: 0.5 }));
    expect(toggleSound(mix, 'b')).toEqual({ mix: [mix[0], mix[2]], full: false });
  });
});

describe('setVolume', () => {
  it('changes one sound and keeps the volume between 0 and 1', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'birds', volume: 0.5 }];
    expect(setVolume(mix, 'rain', 0.9)[0].volume).toBe(0.9);
    expect(setVolume(mix, 'rain', 2)[0].volume).toBe(1);
    expect(setVolume(mix, 'rain', -1)[0].volume).toBe(0);
    expect(setVolume(mix, 'rain', 0.9)[1]).toBe(mix[1]);
  });
});

describe('knownOnly', () => {
  it('drops unknown sounds', () => {
    const mix = [{ soundId: 'rain', volume: 0.3 }, { soundId: 'gone', volume: 0.5 }];
    expect(knownOnly(mix, ['rain'])).toEqual([{ soundId: 'rain', volume: 0.3 }]);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest src/features/sounds/mix.test`
Expected: FAIL, `Cannot find module './mix'`.

- [ ] **Step 3: Write the mix rules**

`src/features/sounds/mix.ts`:

```ts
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
```

- [ ] **Step 4: Run it to see it pass**

Run: `npx jest src/features/sounds/mix.test`
Expected: PASS, 6 tests.

- [ ] **Step 5: Write the failing player test**

This file replaces the shared `expo-audio` stand-in with its own, so it can check each call.

`src/features/sounds/MixPlayer.test.ts`:

```ts
import { createAudioPlayer } from 'expo-audio';
import { MixPlayer } from './MixPlayer';

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(async () => undefined),
  createAudioPlayer: jest.fn(() => ({
    loop: false,
    volume: 1,
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
    setActiveForLockScreen: jest.fn(),
    clearLockScreenControls: jest.fn(),
  })),
}));

const create = createAudioPlayer as jest.Mock;
const sources: Record<string, number> = { rain: 1, birds: 2, breeze: 3 };
const newPlayer = () => new MixPlayer((id) => sources[id] ?? null);

beforeEach(() => create.mockClear());

describe('MixPlayer', () => {
  it('creates a looping player per sound with its volume', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    expect(create).toHaveBeenCalledTimes(2);
    const rain = create.mock.results[0].value;
    expect(rain.loop).toBe(true);
    expect(rain.volume).toBe(0.4);
  });

  it('removes players for sounds taken out of the mix', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    const rain = create.mock.results[0].value;
    mp.apply([{ soundId: 'birds', volume: 0.8 }]);
    expect(rain.remove).toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('starts a newly added sound if the mix is already playing', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }]);
    mp.play();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    expect(create.mock.results[1].value.play).toHaveBeenCalled();
  });

  it('marks unknown sounds as failed and keeps the others', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'missing', volume: 0.5 }, { soundId: 'rain', volume: 0.5 }]);
    expect(mp.failedIds()).toEqual(['missing']);
    mp.play();
    expect(mp.isPlaying()).toBe(true);
  });

  it('marks a sound as failed when its player cannot be created', () => {
    create.mockImplementationOnce(() => { throw new Error('bad file'); });
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    expect(mp.failedIds()).toEqual(['rain']);
  });

  it('does not play with an empty mix', () => {
    const mp = newPlayer();
    mp.play();
    expect(mp.isPlaying()).toBe(false);
  });

  it('shows only the first sound on the lock screen', () => {
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.4 }, { soundId: 'birds', volume: 0.8 }]);
    mp.play();
    expect(create.mock.results[0].value.setActiveForLockScreen).toHaveBeenCalled();
    expect(create.mock.results[1].value.setActiveForLockScreen).not.toHaveBeenCalled();
  });

  it('fades out, stops and restores volumes', async () => {
    jest.useFakeTimers();
    const mp = newPlayer();
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    mp.play();
    const rain = create.mock.results[0].value;
    const done = mp.fadeOut(1000);
    jest.advanceTimersByTime(500);
    expect(rain.volume).toBeCloseTo(0.25);
    jest.advanceTimersByTime(500);
    await done;
    expect(mp.isPlaying()).toBe(false);
    expect(rain.pause).toHaveBeenCalled();
    expect(rain.volume).toBe(0.5);
    jest.useRealTimers();
  });

  it('tells subscribers when something changes', () => {
    const mp = newPlayer();
    const listener = jest.fn();
    const unsubscribe = mp.subscribe(listener);
    mp.apply([{ soundId: 'rain', volume: 0.5 }]);
    mp.play();
    unsubscribe();
    mp.stop();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
```

- [ ] **Step 6: Run it to see it fail**

Run: `npx jest src/features/sounds/MixPlayer`
Expected: FAIL, `Cannot find module './MixPlayer'`.

- [ ] **Step 7: Write the player**

`src/features/sounds/MixPlayer.ts`:

```ts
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

  /** Android needs one player shown in the media notification to keep playing for more than a few minutes. */
  private updateLockScreen(): void {
    const first = this.players.values().next().value as AudioPlayer | undefined;
    for (const player of this.players.values()) {
      if (player !== first || !this.playing) player.clearLockScreenControls();
    }
    if (first && this.playing) first.setActiveForLockScreen(true, { title: 'Mindfulness sounds' });
  }

  private cancelFade(): void {
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    this.fadeTimer = null;
  }

  private emit(): void {
    for (const l of this.listeners) l();
  }
}
```

- [ ] **Step 8: Run the sound tests and the type check**

Run: `npx jest src/features/sounds && npx tsc --noEmit`
Expected: PASS, 24 tests, and no type errors.

- [ ] **Step 9: Commit**

```bash
git add src/features/sounds
git commit -m "Add mix rules and the mix player"
```

---

### Task 7: Sounds tab

**Files:**
- Create: `src/features/sounds/mixPlayerInstance.ts`, `src/features/sounds/SoundsBootstrap.tsx`
- Replace: `app/(tabs)/sounds.tsx`, `app/_layout.tsx`
- Test: `test/sounds.screen.test.tsx`

**Interfaces:**
- Consumes: `MixPlayer`, `toggleSound`, `setVolume`, `knownOnly`, `MAX_MIX` (Task 6); `SOUNDS`, `SOUND_IDS`, `soundSource` (Task 4); `useAppData` and the UI components (Task 3).
- Produces: `mixPlayer` (the one shared `MixPlayer`), `useMixPlaying(): boolean`, `useMixFailed(): string[]`, and `SoundsBootstrap`, which sets up audio once at start and loads the saved mix without playing it.

- [ ] **Step 1: Write the failing screen test**

`test/sounds.screen.test.tsx`:

```tsx
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Sounds tab', () => {
  it('starts with nothing selected', async () => {
    await renderRouter('./app', { initialUrl: '/sounds' });
    expect(await screen.findByText('Nothing selected yet.')).toBeTruthy();
  });

  it('mixes up to 3 sounds and says when the mix is full', async () => {
    await renderRouter('./app', { initialUrl: '/sounds' });
    for (const title of ['Cool breeze', 'Birds chirping', 'Soft rain']) {
      await fireEvent.press(await screen.findByText(title));
    }
    expect(screen.getByText('Play')).toBeTruthy();
    expect(screen.queryByText(/You can play up to 3 sounds/)).toBeNull();

    await fireEvent.press(screen.getByText('Flowing stream'));
    expect(screen.getByText('You can play up to 3 sounds at once. Remove one to add another.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Play'));
    expect(screen.getByText('Stop')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/sounds`
Expected: FAIL, `Unable to find an element with text: Nothing selected yet.`

- [ ] **Step 3: Write the shared player and the start-up loader**

`src/features/sounds/mixPlayerInstance.ts`:

```ts
import { useSyncExternalStore } from 'react';
import { MixPlayer } from './MixPlayer';
import { soundSource } from './catalog';

/** The one mix player shared by the Sounds tab and Practice. */
export const mixPlayer = new MixPlayer(soundSource);

const subscribe = (cb: () => void) => mixPlayer.subscribe(cb);

export function useMixPlaying(): boolean {
  return useSyncExternalStore(subscribe, () => mixPlayer.isPlaying(), () => false);
}

export function useMixFailed(): string[] {
  // A string snapshot, because a new array on every call would make React re-render forever.
  const joined = useSyncExternalStore(subscribe, () => mixPlayer.failedIds().join(','), () => '');
  return joined ? joined.split(',') : [];
}
```

`src/features/sounds/SoundsBootstrap.tsx`:

```tsx
import { useEffect } from 'react';
import { useAppData } from '../../storage/DataProvider';
import { mixPlayer } from './mixPlayerInstance';
import { knownOnly } from './mix';
import { SOUND_IDS } from './catalog';

/** Sets up audio once at start and loads the last mix, without playing it. */
export function SoundsBootstrap() {
  const { data } = useAppData();
  useEffect(() => {
    mixPlayer.init().catch(() => undefined);
    mixPlayer.apply(knownOnly(data.lastMix, SOUND_IDS));
    // Runs once: later changes go through the Sounds tab, which calls mixPlayer.apply itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
```

- [ ] **Step 4: Write the Sounds tab and add the loader to the root layout**

`app/(tabs)/sounds.tsx`:

```tsx
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { Body, Button, Card, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { SOUNDS } from '../../src/features/sounds/catalog';
import { MAX_MIX, setVolume, toggleSound } from '../../src/features/sounds/mix';
import { mixPlayer, useMixFailed, useMixPlaying } from '../../src/features/sounds/mixPlayerInstance';

export default function SoundsScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const playing = useMixPlaying();
  const failed = useMixFailed();
  const [message, setMessage] = useState('');
  const mix = data.lastMix;

  function toggle(soundId: string) {
    const result = toggleSound(mix, soundId);
    if (result.full) {
      setMessage(`You can play up to ${MAX_MIX} sounds at once. Remove one to add another.`);
      return;
    }
    setMessage('');
    mixPlayer.apply(result.mix);
    update((d) => ({ ...d, lastMix: result.mix }));
  }

  function previewVolume(soundId: string, volume: number) {
    mixPlayer.apply(setVolume(mix, soundId, volume));
  }

  function saveVolume(soundId: string, volume: number) {
    const next = setVolume(mix, soundId, volume);
    mixPlayer.apply(next);
    update((d) => ({ ...d, lastMix: next }));
  }

  return (
    <Screen>
      <Title>Sounds</Title>
      <Body muted>Tap up to {MAX_MIX} sounds to mix them. They keep playing when your screen locks.</Body>

      <View style={styles.grid}>
        {SOUNDS.map((s) => {
          const entry = mix.find((e) => e.soundId === s.id);
          const selected = entry !== undefined;
          const unavailable = failed.includes(s.id);
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => toggle(s.id)}
              style={[
                styles.tile,
                { borderColor: selected ? c.accent : c.border, backgroundColor: selected ? c.track : c.card },
              ]}
            >
              <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? c.accent : c.muted} />
              <Text style={{ color: c.text, fontSize: 16 }}>{s.title}</Text>
              {unavailable ? <Text style={{ color: c.danger }}>Unavailable</Text> : null}
            </Pressable>
          );
        })}
      </View>

      {message ? <Body muted>{message}</Body> : null}

      {mix.length > 0 ? (
        <Card>
          {mix.map((entry) => {
            const info = SOUNDS.find((s) => s.id === entry.soundId);
            if (!info) return null;
            return (
              <View key={entry.soundId} style={styles.volumeRow}>
                <Text style={{ color: c.text, width: 120 }}>{info.title}</Text>
                <Slider
                  style={{ flex: 1 }}
                  minimumValue={0}
                  maximumValue={1}
                  value={entry.volume}
                  minimumTrackTintColor={c.accent}
                  maximumTrackTintColor={c.border}
                  thumbTintColor={c.accent}
                  accessibilityLabel={`${info.title} volume`}
                  onValueChange={(v) => previewVolume(entry.soundId, v)}
                  onSlidingComplete={(v) => saveVolume(entry.soundId, v)}
                />
              </View>
            );
          })}
          <Button label={playing ? 'Stop' : 'Play'} onPress={() => (playing ? mixPlayer.stop() : mixPlayer.play())} />
        </Card>
      ) : (
        <Body muted>Nothing selected yet.</Body>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '47%', borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 },
  volumeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
```

`app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';
import { SoundsBootstrap } from '../src/features/sounds/SoundsBootstrap';

function AppStack() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SoundsBootstrap />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
```

- [ ] **Step 5: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 59 tests, and no type errors.

- [ ] **Step 6: Manual check on the phone**

The development build from Task 3 already includes background playback, so no new build is needed. Run `npx expo start` and open the app.

- [ ] Tapping a sound adds it, and a fourth shows the "mix is full" message.
- [ ] Play starts all chosen sounds; each slider changes only its own sound.
- [ ] Lock the screen: the mix keeps playing for at least 10 minutes, and the media notification can stop it.
- [ ] Open another app: the mix keeps playing.
- [ ] Each loop point is silent and smooth.
- [ ] Close and reopen the app: the same sounds and volumes are selected, and nothing plays until Play is pressed.
- [ ] On the website, the mix plays while the page is open.

- [ ] **Step 7: Commit**

```bash
git add app src test
git commit -m "Add the Sounds tab with mixing and background playback"
```

---

### Task 8: Bells and the end-bell backup

**Files:**
- Create: `src/features/practice/bell.ts`, `src/features/practice/useNow.ts`, `src/features/practice/endBell.ts`
- Modify: `app.json` (adds the `expo-notifications` plugin with the bell sound)

**Interfaces:**
- Consumes: `BELL` (Task 4); `expo-audio`; `expo-notifications`.
- Produces:
  - `ringBell(): void` (never throws).
  - `useNow(intervalMs: number | null): number`.
  - `prepareEndBell(): Promise<boolean>` (Android only: sets up the "session-end" channel with the bell sound and asks for notification permission), `scheduleEndBell(at: number): Promise<string | null>`, `cancelEndBell(id: string | null): Promise<void>`. On other platforms they do nothing and return `false` or `null`.

These are thin wrappers around device features, so they are checked on the phone in Task 10 rather than by unit tests. While the app is open it rings its own bell, so the notification handler keeps the backup notification silent and hidden in the foreground.

- [ ] **Step 1: Write the bell, clock and end-bell modules**

`src/features/practice/bell.ts`:

```ts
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
```

`src/features/practice/useNow.ts`:

```ts
import { useEffect, useState } from 'react';

/** The current time, refreshed every `intervalMs`. Pass null to stop refreshing. */
export function useNow(intervalMs: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (intervalMs === null) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
```

`src/features/practice/endBell.ts`:

```ts
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'session-end';
const BELL_FILE = 'bell.wav';
const supported = Platform.OS === 'android';

if (supported) {
  // While the app is open, it rings its own bell, so the notification stays silent and hidden.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Sets up the notification channel and asks for permission. Resolves true if the backup end bell can be used. */
export async function prepareEndBell(): Promise<boolean> {
  if (!supported) return false;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'End of session bell',
      importance: Notifications.AndroidImportance.HIGH,
      sound: BELL_FILE,
    });
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

/** Schedules the backup bell for `at` (ms since 1970). Resolves to an id for cancelEndBell, or null. */
export async function scheduleEndBell(at: number): Promise<string | null> {
  if (!supported) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Session complete', body: 'Your practice has finished.', sound: BELL_FILE },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
    });
  } catch {
    return null;
  }
}

export async function cancelEndBell(id: string | null): Promise<void> {
  if (!supported || id === null) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Nothing to cancel.
  }
}
```

- [ ] **Step 2: Add the notifications plugin**

In `app.json`, add this entry at the end of the `"plugins"` list, after `"expo-sharing"`. The plugin copies `bell.wav` into the Android app, so notifications can play it with the screen off. Leave the rest of the file as it is, including what `eas init` added in Task 3.

```json
      [
        "expo-notifications",
        {
          "sounds": ["./assets/bells/bell.wav"]
        }
      ]
```

- [ ] **Step 3: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 59 tests, and no type errors.

- [ ] **Step 4: Make a new development build**

A new config plugin changes the native app, so the build from Task 3 can't use it.

**Dipto:** run `npx eas-cli@latest build --profile development --platform android`, then install the new APK on the phone in place of the old one.

- [ ] **Step 5: Commit**

```bash
git add app.json src/features/practice
git commit -m "Add bells and the Android end-bell notification"
```

---

### Task 9: Goal logic

**Files:**
- Create: `src/features/goals/periods.ts`, test `src/features/goals/periods.test.ts`
- Create: `src/features/goals/progress.ts`, test `src/features/goals/progress.test.ts`
- Create: `src/features/goals/labels.ts`, test `src/features/goals/labels.test.ts`
- Create: `src/features/goals/goalForm.ts`, test `src/features/goals/goalForm.test.ts`

**Interfaces:**
- Consumes: `Goal`, `Session`, `Tick`, `Period`, `WeekStart`, `GoalKind` (Task 2).
- Produces:
  - `PeriodRange { start: Date; end: Date }` (start included, end excluded, local time), `periodRange(period, now: Date, weekStart)`, `previousRange(period, range, weekStart)`, `inRange(isoTime, range)`.
  - `Progress { current; target; done }`, `PastProgress extends Progress { range }`, `ProgressSources { sessions; ticks }`, `progressInRange(goal, src, range)`, `goalProgress(goal, src, now: Date, weekStart)`, `pastProgress(goal, src, now: Date, weekStart, count)` (newest first, never before the goal was created), `progressLabel(goal, p)` ("6 of 10 minutes").
  - `displayTitle(goal)` ("Practise 10 minutes a day" for an untitled practice goal), `periodLabel(range, period)`.
  - `GoalForm { kind; title; targetText; period }`, `emptyForm()`, `formFromGoal(goal)`, `checkForm(form): { ok: true; target: number } | { ok: false; error: string }`, `goalFromForm(form, target, existing: Goal | null, id, now: Date): Goal`.

`AppData` has `sessions` and `ticks`, so screens pass `data` itself as the `ProgressSources`.

- [ ] **Step 1: Write the failing periods test**

`src/features/goals/periods.test.ts`:

```ts
import { periodRange, previousRange, inRange } from './periods';

// Built with local-time Date constructors so the tests pass in any time zone.
const wed = new Date(2026, 11, 16, 15, 30); // Wednesday 16 Dec 2026, 3:30 PM

describe('periodRange', () => {
  it('daily runs from local midnight to the next midnight', () => {
    const r = periodRange('daily', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 16));
    expect(r.end).toEqual(new Date(2026, 11, 17));
  });

  it('weekly starts on Monday by default', () => {
    const r = periodRange('weekly', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 14));
    expect(r.end).toEqual(new Date(2026, 11, 21));
  });

  it('weekly can start on Saturday', () => {
    const r = periodRange('weekly', wed, 6);
    expect(r.start).toEqual(new Date(2026, 11, 12));
    expect(r.end).toEqual(new Date(2026, 11, 19));
  });

  it('a week starting today begins today', () => {
    const r = periodRange('weekly', wed, 3);
    expect(r.start).toEqual(new Date(2026, 11, 16));
  });

  it('weekly crosses the end of the year', () => {
    const r = periodRange('weekly', new Date(2026, 11, 31, 9), 1); // Thursday 31 Dec
    expect(r.start).toEqual(new Date(2026, 11, 28));
    expect(r.end).toEqual(new Date(2027, 0, 4));
  });

  it('monthly runs from the 1st to the 1st of next month', () => {
    const r = periodRange('monthly', wed, 1);
    expect(r.start).toEqual(new Date(2026, 11, 1));
    expect(r.end).toEqual(new Date(2027, 0, 1));
  });

  it('monthly handles February', () => {
    const r = periodRange('monthly', new Date(2027, 1, 28), 1);
    expect(r.end).toEqual(new Date(2027, 2, 1));
  });
});

describe('previousRange', () => {
  it('steps back one period', () => {
    expect(previousRange('daily', periodRange('daily', wed, 1), 1).start).toEqual(new Date(2026, 11, 15));
    expect(previousRange('weekly', periodRange('weekly', wed, 1), 1).start).toEqual(new Date(2026, 11, 7));
    expect(previousRange('monthly', periodRange('monthly', wed, 1), 1).start).toEqual(new Date(2026, 10, 1));
  });
});

describe('inRange', () => {
  it('includes the start and excludes the end', () => {
    const r = periodRange('daily', wed, 1);
    expect(inRange(r.start.toISOString(), r)).toBe(true);
    expect(inRange(r.end.toISOString(), r)).toBe(false);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest src/features/goals/periods`
Expected: FAIL, `Cannot find module './periods'`.

- [ ] **Step 3: Write the periods**

`src/features/goals/periods.ts`:

```ts
import type { Period, WeekStart } from '../../storage/types';

export interface PeriodRange {
  /** Inclusive, local time. */
  start: Date;
  /** Exclusive, local time. */
  end: Date;
}

/** The daily, weekly or monthly period that contains `now`, in the phone's local time. */
export function periodRange(period: Period, now: Date, weekStart: WeekStart): PeriodRange {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  if (period === 'daily') {
    return { start: new Date(y, m, d), end: new Date(y, m, d + 1) };
  }
  if (period === 'weekly') {
    const back = (now.getDay() - weekStart + 7) % 7;
    return { start: new Date(y, m, d - back), end: new Date(y, m, d - back + 7) };
  }
  return { start: new Date(y, m, 1), end: new Date(y, m + 1, 1) };
}

/** The period just before `range`. */
export function previousRange(period: Period, range: PeriodRange, weekStart: WeekStart): PeriodRange {
  return periodRange(period, new Date(range.start.getTime() - 1), weekStart);
}

export function inRange(isoTime: string, range: PeriodRange): boolean {
  const t = new Date(isoTime).getTime();
  return t >= range.start.getTime() && t < range.end.getTime();
}
```

- [ ] **Step 4: Run it to see it pass**

Run: `npx jest src/features/goals/periods`
Expected: PASS, 9 tests.

- [ ] **Step 5: Write the failing progress test**

`src/features/goals/progress.test.ts`:

```ts
import type { Goal, Session, Tick } from '../../storage/types';
import { goalProgress, pastProgress, progressLabel } from './progress';

const now = new Date(2026, 11, 16, 15, 0); // Wednesday
const at = (day: number, hour = 8) => new Date(2026, 11, day, hour).toISOString();

const session = (id: string, day: number, minutes: number): Session => ({
  id, startedAt: at(day), plannedMinutes: minutes, actualMinutes: minutes, completed: true,
});

const goal = (over: Partial<Goal>): Goal => ({
  id: 'g1', kind: 'practiceMinutes', title: '', target: 10, period: 'daily',
  paused: false, createdAt: new Date(2026, 10, 1).toISOString(), ...over,
});

const sessions = [session('a', 16, 6), session('b', 15, 10), session('c', 14, 5), session('d', 9, 20)];
const ticks: Tick[] = [
  { goalId: 'g1', time: at(16, 21) },
  { goalId: 'g1', time: at(15, 21) },
  { goalId: 'other', time: at(16, 21) },
];

describe('goalProgress', () => {
  it('adds up practice minutes for today', () => {
    expect(goalProgress(goal({}), { sessions, ticks }, now, 1)).toEqual({ current: 6, target: 10, done: false });
  });

  it('counts sessions this week (Monday start)', () => {
    const g = goal({ kind: 'practiceSessions', period: 'weekly', target: 3 });
    expect(goalProgress(g, { sessions, ticks }, now, 1)).toEqual({ current: 3, target: 3, done: true });
  });

  it('counts only this goal\'s ticks', () => {
    const g = goal({ kind: 'custom', target: 1 });
    expect(goalProgress(g, { sessions, ticks }, now, 1)).toEqual({ current: 1, target: 1, done: true });
  });

  it('adds up minutes for the month', () => {
    const g = goal({ period: 'monthly', target: 100 });
    expect(goalProgress(g, { sessions, ticks }, now, 1).current).toBe(41);
  });
});

describe('pastProgress', () => {
  it('lists earlier days, newest first', () => {
    const past = pastProgress(goal({}), { sessions, ticks }, now, 1, 2);
    expect(past.map((p) => p.current)).toEqual([10, 5]);
    expect(past[0].range.start).toEqual(new Date(2026, 11, 15));
    expect(past[0].done).toBe(true);
  });

  it('stops at the day the goal was created', () => {
    const g = goal({ createdAt: new Date(2026, 11, 15, 12).toISOString() });
    const past = pastProgress(g, { sessions, ticks }, now, 1, 7);
    expect(past).toHaveLength(1);
  });
});

describe('progressLabel', () => {
  it('names the unit', () => {
    expect(progressLabel(goal({}), { current: 6, target: 10, done: false })).toBe('6 of 10 minutes');
    expect(progressLabel(goal({ kind: 'practiceSessions' }), { current: 1, target: 5, done: false })).toBe('1 of 5 sessions');
    expect(progressLabel(goal({ kind: 'custom' }), { current: 0, target: 1, done: false })).toBe('0 of 1 times');
  });
});
```

- [ ] **Step 6: Run it to see it fail**

Run: `npx jest src/features/goals/progress`
Expected: FAIL, `Cannot find module './progress'`.

- [ ] **Step 7: Write the progress maths**

`src/features/goals/progress.ts`:

```ts
import type { Goal, Session, Tick, WeekStart } from '../../storage/types';
import { periodRange, previousRange, inRange, type PeriodRange } from './periods';

export interface Progress {
  current: number;
  target: number;
  done: boolean;
}

export interface PastProgress extends Progress {
  range: PeriodRange;
}

export interface ProgressSources {
  sessions: Session[];
  ticks: Tick[];
}

export function progressInRange(goal: Goal, src: ProgressSources, range: PeriodRange): Progress {
  let current = 0;
  if (goal.kind === 'practiceMinutes') {
    current = src.sessions
      .filter((s) => inRange(s.startedAt, range))
      .reduce((sum, s) => sum + s.actualMinutes, 0);
  } else if (goal.kind === 'practiceSessions') {
    current = src.sessions.filter((s) => inRange(s.startedAt, range)).length;
  } else {
    current = src.ticks.filter((t) => t.goalId === goal.id && inRange(t.time, range)).length;
  }
  return { current, target: goal.target, done: current >= goal.target };
}

export function goalProgress(goal: Goal, src: ProgressSources, now: Date, weekStart: WeekStart): Progress {
  return progressInRange(goal, src, periodRange(goal.period, now, weekStart));
}

/** The `count` periods before the current one, newest first, never earlier than the goal's creation. */
export function pastProgress(
  goal: Goal,
  src: ProgressSources,
  now: Date,
  weekStart: WeekStart,
  count: number,
): PastProgress[] {
  const created = new Date(goal.createdAt).getTime();
  const out: PastProgress[] = [];
  let range = periodRange(goal.period, now, weekStart);
  for (let i = 0; i < count; i++) {
    range = previousRange(goal.period, range, weekStart);
    if (range.end.getTime() <= created) break;
    out.push({ ...progressInRange(goal, src, range), range });
  }
  return out;
}

/** Short label for the progress bar, e.g. "6 of 10 minutes". */
export function progressLabel(goal: Goal, p: Progress): string {
  const unit =
    goal.kind === 'practiceMinutes' ? 'minutes' : goal.kind === 'practiceSessions' ? 'sessions' : 'times';
  return `${p.current} of ${p.target} ${unit}`;
}
```

- [ ] **Step 8: Run it to see it pass**

Run: `npx jest src/features/goals/progress`
Expected: PASS, 7 tests.

- [ ] **Step 9: Write the failing labels and form tests**

`src/features/goals/labels.test.ts`:

```ts
import type { Goal } from '../../storage/types';
import { displayTitle, periodLabel } from './labels';

const goal = (over: Partial<Goal>): Goal => ({
  id: 'g', kind: 'practiceMinutes', title: '', target: 10, period: 'daily', paused: false, createdAt: '', ...over,
});

describe('displayTitle', () => {
  it('uses the goal\'s own title when there is one', () => {
    expect(displayTitle(goal({ title: '  Evening calm ' }))).toBe('Evening calm');
  });

  it('builds a title for untitled practice goals', () => {
    expect(displayTitle(goal({}))).toBe('Practise 10 minutes a day');
    expect(displayTitle(goal({ kind: 'practiceSessions', target: 1, period: 'weekly' }))).toBe('Practise 1 time a week');
    expect(displayTitle(goal({ kind: 'practiceSessions', target: 5, period: 'monthly' }))).toBe('Practise 5 times a month');
  });
});

describe('periodLabel', () => {
  it('starts weekly labels with "Week of"', () => {
    expect(periodLabel({ start: new Date(2026, 11, 14) }, 'weekly').startsWith('Week of ')).toBe(true);
  });
});
```

`src/features/goals/goalForm.test.ts`:

```ts
import { checkForm, emptyForm, formFromGoal, goalFromForm } from './goalForm';
import type { Goal } from '../../storage/types';

const goal: Goal = {
  id: 'g1',
  kind: 'practiceSessions',
  title: '',
  target: 5,
  period: 'weekly',
  paused: true,
  createdAt: '2026-12-01T00:00:00.000Z',
};

describe('checkForm', () => {
  it('accepts the empty form defaults', () => {
    expect(checkForm(emptyForm())).toEqual({ ok: true, target: 10 });
  });

  it('needs a name for a custom goal only', () => {
    expect(checkForm({ ...emptyForm(), kind: 'custom', title: '  ' })).toEqual({
      ok: false,
      error: 'Give this goal a name.',
    });
    expect(checkForm({ ...emptyForm(), kind: 'custom', title: 'Walk outside' }).ok).toBe(true);
  });

  it('needs a whole-number target from 1 to 9999', () => {
    for (const bad of ['', '0', '-1', '2.5', 'ten', '10000']) {
      expect(checkForm({ ...emptyForm(), targetText: bad }).ok).toBe(false);
    }
    expect(checkForm({ ...emptyForm(), targetText: ' 9999 ' })).toEqual({ ok: true, target: 9999 });
  });
});

describe('goalFromForm', () => {
  it('creates a running goal with a trimmed title', () => {
    const now = new Date('2026-12-15T08:00:00.000Z');
    const g = goalFromForm({ kind: 'custom', title: ' Walk ', targetText: '3', period: 'weekly' }, 3, null, 'new1', now);
    expect(g).toEqual({
      id: 'new1',
      kind: 'custom',
      title: 'Walk',
      target: 3,
      period: 'weekly',
      paused: false,
      createdAt: '2026-12-15T08:00:00.000Z',
    });
  });

  it('keeps id, kind, paused and createdAt when editing', () => {
    const form = { ...formFromGoal(goal), kind: 'custom' as const, targetText: '7', period: 'monthly' as const };
    const g = goalFromForm(form, 7, goal, 'ignored', new Date());
    expect(g).toEqual({ ...goal, target: 7, period: 'monthly' });
  });
});
```

- [ ] **Step 10: Run them to see them fail**

Run: `npx jest src/features/goals/labels src/features/goals/goalForm`
Expected: FAIL, `Cannot find module './labels'` and `Cannot find module './goalForm'`.

- [ ] **Step 11: Write the labels and the form rules**

`src/features/goals/labels.ts`:

```ts
import type { Goal, Period } from '../../storage/types';

const PER: Record<Period, string> = { daily: 'a day', weekly: 'a week', monthly: 'a month' };

/** The goal's own title, or a generated one for practice goals left untitled. */
export function displayTitle(goal: Goal): string {
  const own = goal.title.trim();
  if (own) return own;
  if (goal.kind === 'practiceMinutes') return `Practise ${goal.target} minutes ${PER[goal.period]}`;
  if (goal.kind === 'practiceSessions') {
    return `Practise ${goal.target} ${goal.target === 1 ? 'time' : 'times'} ${PER[goal.period]}`;
  }
  return 'Untitled goal';
}

export function periodLabel(range: { start: Date }, period: Period): string {
  const opts: Intl.DateTimeFormatOptions =
    period === 'monthly' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' };
  const prefix = period === 'weekly' ? 'Week of ' : '';
  return prefix + range.start.toLocaleDateString(undefined, opts);
}
```

`src/features/goals/goalForm.ts`:

```ts
import type { Goal, GoalKind, Period } from '../../storage/types';

export interface GoalForm {
  kind: GoalKind;
  title: string;
  targetText: string;
  period: Period;
}

export type GoalFormResult = { ok: true; target: number } | { ok: false; error: string };

export function emptyForm(): GoalForm {
  return { kind: 'practiceMinutes', title: '', targetText: '10', period: 'daily' };
}

export function formFromGoal(goal: Goal): GoalForm {
  return { kind: goal.kind, title: goal.title, targetText: String(goal.target), period: goal.period };
}

/** Checks the form. A custom goal needs a title; every goal needs a whole-number target from 1 to 9999. */
export function checkForm(form: GoalForm): GoalFormResult {
  if (form.kind === 'custom' && form.title.trim() === '') {
    return { ok: false, error: 'Give this goal a name.' };
  }
  const t = form.targetText.trim();
  if (!/^\d{1,4}$/.test(t) || Number(t) < 1) {
    return { ok: false, error: 'Enter a whole number from 1 to 9999.' };
  }
  return { ok: true, target: Number(t) };
}

/** A new goal, or `existing` with the form's changes. Kind can't change once a goal exists, so its history stays meaningful. */
export function goalFromForm(form: GoalForm, target: number, existing: Goal | null, id: string, now: Date): Goal {
  if (existing) {
    return { ...existing, title: form.title.trim(), target, period: form.period };
  }
  return {
    id,
    kind: form.kind,
    title: form.title.trim(),
    target,
    period: form.period,
    paused: false,
    createdAt: now.toISOString(),
  };
}
```

- [ ] **Step 12: Run the goal tests in two time zones and the type check**

Run: `TZ=Asia/Dhaka npx jest src/features/goals && TZ=America/New_York npx jest src/features/goals && npx tsc --noEmit`
Expected: PASS twice, 24 tests each time, and no type errors.

- [ ] **Step 13: Commit**

```bash
git add src/features/goals
git commit -m "Add goal periods, progress, labels and form rules"
```

---

### Task 10: Practice screens

**Files:**
- Replace: `app/(tabs)/index.tsx` (start screen), `app/_layout.tsx`
- Create: `app/session.tsx` (running session and "Well done")
- Test: `test/practice.screen.test.tsx`

**Interfaces:**
- Consumes: timer and minutes functions and `GUIDE_STEPS` (Task 5); `mixPlayer` (Task 7); `ringBell`, `useNow`, `prepareEndBell`, `scheduleEndBell`, `cancelEndBell` (Task 8); `goalProgress`, `progressLabel`, `displayTitle` (Task 9); `useAppData`, `notify`, `confirm`, `newId` and the UI components (Tasks 2 and 3).
- Produces: the route `/session` with string params `minutes`, `guide` (`'1'` or `'0'`), `bells` (`'1'` or `'0'`) and `mix` (`'1'` or `'0'`).

How the session works:
- On start it rings the bell (if on), plays the mix (if "Use my current mix" is on), and on Android schedules the backup end bell.
- Pausing stops the mix and the backup notification; resuming starts both again.
- At the end it cancels the notification, rings the bell unless the app noticed the end more than 3 seconds late (the notification has rung by then), fades the mix out over 5 seconds, and saves the session if `shouldSave` allows.
- Leaving the screen any other way, such as Android's back button, ends the session as if End was pressed. The check waits a moment so React's development double mount doesn't end it.
- If "Use my current mix" is off, the session leaves the Sounds tab's player as it is.

- [ ] **Step 1: Write the failing screen test**

`test/practice.screen.test.tsx`:

```tsx
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Practice', () => {
  it('runs a session to the end and saves it', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('5 min'));
    await fireEvent.press(screen.getByText('Start'));
    expect(await screen.findByText('Breathe in')).toBeTruthy();
    expect(screen.getByText('5:00')).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(5 * 60_000 + 500);
    });
    expect(await screen.findByText('Well done')).toBeTruthy();
    expect(screen.getByText('You have practised 5 minutes today.')).toBeTruthy();
  });

  it('shows the guide when it is switched on', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent(await screen.findByLabelText('Written guide'), 'valueChange', true);
    await fireEvent.press(screen.getByText('Start'));
    expect(await screen.findByText(/Settle into a comfortable position/)).toBeTruthy();
  });

  it('turns away a custom length over 60', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('Custom'));
    await fireEvent.changeText(screen.getByLabelText('Custom length in minutes'), '75');
    expect(screen.getByText('Enter a whole number of minutes from 1 to 60.')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/practice`
Expected: FAIL, `Unable to find an element with text: 5 min`.

- [ ] **Step 3: Write the start screen**

`app/(tabs)/index.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { Platform, Switch, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Card, Choice, Row, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { notify } from '../../src/ui/dialog';
import { prepareEndBell } from '../../src/features/practice/endBell';
import { parseMinutes } from '../../src/features/practice/minutes';

const PRESETS = [5, 10, 15, 20];
type LengthChoice = number | 'custom';

function greeting(name: string, hour: number): string {
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return name.trim() ? `${part}, ${name.trim()}` : part;
}

export default function PracticeScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const saved = data.settings.defaultLength;
  const [choice, setChoice] = useState<LengthChoice>(PRESETS.includes(saved) ? saved : 'custom');
  const [customText, setCustomText] = useState(PRESETS.includes(saved) ? '' : String(saved));
  const [guide, setGuide] = useState(data.settings.guideDefault);
  const [bells, setBells] = useState(data.settings.bellsOn);
  const [withMix, setWithMix] = useState(false);
  const [starting, setStarting] = useState(false);

  // Tabs stay mounted, so follow changes made in Profile or by the last session.
  useEffect(() => {
    if (PRESETS.includes(saved)) {
      setChoice(saved);
    } else {
      setChoice('custom');
      setCustomText(String(saved));
    }
  }, [saved]);
  useEffect(() => setBells(data.settings.bellsOn), [data.settings.bellsOn]);

  const minutes = choice === 'custom' ? parseMinutes(customText) : choice;
  const hasMix = data.lastMix.length > 0;

  async function start() {
    if (minutes === null || starting) return;
    setStarting(true);
    try {
      if (Platform.OS === 'android' && bells) {
        const allowed = await prepareEndBell();
        if (!allowed && !data.settings.endBellNoticeShown) {
          notify(
            'The end bell may be late with the screen off',
            'Without notifications, Android can delay the end bell while your screen is locked. You can allow notifications for this app in your phone settings at any time.',
          );
          update((d) => ({ ...d, settings: { ...d.settings, endBellNoticeShown: true } }));
        }
      }
      update((d) => ({ ...d, settings: { ...d.settings, defaultLength: minutes } }));
      router.push({
        pathname: '/session',
        params: {
          minutes: String(minutes),
          guide: guide ? '1' : '0',
          bells: bells ? '1' : '0',
          mix: withMix && hasMix ? '1' : '0',
        },
      });
    } finally {
      setStarting(false);
    }
  }

  return (
    <Screen>
      <Title>{greeting(data.profile.name, new Date().getHours())}</Title>
      <Body muted>Choose a length and begin when you're ready.</Body>

      <Card>
        <Choice<LengthChoice>
          options={[...PRESETS.map((m) => ({ label: `${m} min`, value: m as LengthChoice })), { label: 'Custom', value: 'custom' }]}
          value={choice}
          onChange={setChoice}
        />
        {choice === 'custom' ? (
          <>
            <TextInput
              value={customText}
              onChangeText={setCustomText}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="Minutes (1 to 60)"
              placeholderTextColor={c.muted}
              accessibilityLabel="Custom length in minutes"
              style={{ borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 10, color: c.text }}
            />
            {customText !== '' && minutes === null ? (
              <Text style={{ color: c.danger }}>Enter a whole number of minutes from 1 to 60.</Text>
            ) : null}
          </>
        ) : null}
      </Card>

      <Card>
        <Row label="Written guide">
          <Switch value={guide} onValueChange={setGuide} accessibilityLabel="Written guide" />
        </Row>
        <Row label="Bells">
          <Switch value={bells} onValueChange={setBells} accessibilityLabel="Bells" />
        </Row>
        {hasMix ? (
          <Row label="Use my current mix">
            <Switch value={withMix} onValueChange={setWithMix} accessibilityLabel="Use my current mix" />
          </Row>
        ) : null}
      </Card>

      <Button label="Start" onPress={start} disabled={minutes === null || starting} />
    </Screen>
  );
}
```

- [ ] **Step 4: Write the session screen and add it to the root layout**

`app/session.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Button, Card, Heading, ProgressBar, Screen, Title } from '../src/ui/components';
import { useColors } from '../src/theme/colors';
import { useAppData } from '../src/storage/DataProvider';
import { confirm } from '../src/ui/dialog';
import { newId } from '../src/storage/ids';
import { useNow } from '../src/features/practice/useNow';
import { ringBell } from '../src/features/practice/bell';
import { cancelEndBell, scheduleEndBell } from '../src/features/practice/endBell';
import { minutesToday } from '../src/features/practice/minutes';
import {
  breathPhase,
  circleScale,
  elapsedMs,
  endsAt,
  formatClock,
  guideStepIndex,
  isFinished,
  isPaused,
  lateByMs,
  MIN_COUNTED_MS,
  pauseTimer,
  remainingMs,
  resumeTimer,
  shouldSave,
  startTimer,
  toSession,
  type TimerState,
} from '../src/features/practice/timer';
import { GUIDE_STEPS } from '../assets/guide/steps';
import { mixPlayer } from '../src/features/sounds/mixPlayerInstance';
import { goalProgress, progressLabel } from '../src/features/goals/progress';
import { displayTitle } from '../src/features/goals/labels';

/** If the app only notices the end this late, the backup notification has already rung, so it doesn't ring again. */
const LATE_BELL_MS = 3000;
const FADE_MS = 5000;

type Stage = 'running' | 'done';

export default function SessionScreen() {
  const params = useLocalSearchParams<{ minutes?: string; guide?: string; bells?: string; mix?: string }>();
  const minutes = Math.min(Math.max(Number(params.minutes) || 10, 1), 60);
  const guideOn = params.guide === '1';
  const bellsOn = params.bells !== '0';
  const mixOn = params.mix === '1';

  const { data, update } = useAppData();
  const c = useColors();
  const [timer, setTimer] = useState<TimerState>(() => startTimer(Date.now(), minutes));
  const [stage, setStage] = useState<Stage>('running');
  const now = useNow(stage === 'running' ? 50 : null);

  // Refs hold the latest values for code that runs outside a render (timers, unmount).
  const timerRef = useRef(timer);
  timerRef.current = timer;
  const stageRef = useRef<Stage>('running');
  const notificationRef = useRef<string | null>(null);

  async function reschedule(t: TimerState) {
    await cancelEndBell(notificationRef.current);
    notificationRef.current = null;
    if (!bellsOn || isPaused(t)) return;
    const id = await scheduleEndBell(endsAt(t, Date.now()));
    // The session may have ended while scheduling.
    if (stageRef.current !== 'running') await cancelEndBell(id);
    else notificationRef.current = id;
  }

  function finish(completed: boolean) {
    if (stageRef.current !== 'running') return;
    stageRef.current = 'done';
    const at = Date.now();
    const t = timerRef.current;
    cancelEndBell(notificationRef.current);
    notificationRef.current = null;

    const finishedLate = completed && lateByMs(t, at) > LATE_BELL_MS;
    if (bellsOn && !finishedLate) ringBell();
    if (mixOn) mixPlayer.fadeOut(FADE_MS);

    if (shouldSave(t, at, completed)) {
      const session = toSession(newId(), t, at, completed);
      update((d) => ({ ...d, sessions: [...d.sessions, session] }));
    }
    setStage('done');
  }

  const mountedRef = useRef(false);

  // Start: bell, mix and backup end bell.
  useEffect(() => {
    mountedRef.current = true;
    if (bellsOn) ringBell();
    if (mixOn) mixPlayer.play();
    reschedule(timerRef.current);
    return () => {
      mountedRef.current = false;
      // Leaving the screen any other way (for example Android's back button) ends the session.
      // The check runs a moment later so React's development double mount doesn't end it.
      setTimeout(() => {
        if (!mountedRef.current) finish(false);
      }, 0);
    };
    // Runs once for this session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage === 'running' && isFinished(timer, now)) finish(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, stage, timer]);

  function togglePause() {
    const at = Date.now();
    const next = isPaused(timer) ? resumeTimer(timer, at) : pauseTimer(timer, at);
    setTimer(next);
    timerRef.current = next;
    if (mixOn) {
      if (isPaused(next)) mixPlayer.stop();
      else mixPlayer.play();
    }
    reschedule(next);
  }

  async function endEarly() {
    const short = elapsedMs(timerRef.current, Date.now()) < MIN_COUNTED_MS;
    const ok = await confirm(
      'End this session?',
      short ? "Sessions shorter than 1 minute aren't saved." : 'The time you have practised so far will be saved.',
      'End',
    );
    if (ok) finish(false);
  }

  if (stage === 'done') {
    return <DoneView minutesToday={minutesToday(data.sessions, new Date())} />;
  }

  const elapsed = elapsedMs(timer, now);
  const breath = breathPhase(elapsed);
  const scale = circleScale(breath);
  const step = guideOn ? GUIDE_STEPS[guideStepIndex(elapsed, timer.plannedMs, GUIDE_STEPS.length)] : null;

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        <Text style={[styles.clock, { color: c.text }]} accessibilityLabel={`${formatClock(remainingMs(timer, now))} left`}>
          {formatClock(remainingMs(timer, now))}
        </Text>
        <View style={styles.circleBox}>
          <View
            style={[styles.circle, { backgroundColor: c.track, borderColor: c.accent, transform: [{ scale }] }]}
          />
          <Text style={[styles.breath, { color: c.text }]}>
            {isPaused(timer) ? 'Paused' : breath.phase === 'in' ? 'Breathe in' : 'Breathe out'}
          </Text>
        </View>
        {step ? <Body>{step}</Body> : null}
      </View>
      <View style={styles.buttons}>
        <Button label={isPaused(timer) ? 'Resume' : 'Pause'} kind="secondary" onPress={togglePause} />
        <Button label="End" kind="danger" onPress={endEarly} />
      </View>
    </Screen>
  );
}

function DoneView({ minutesToday: today }: { minutesToday: number }) {
  const { data } = useAppData();
  const now = new Date();
  const goals = data.goals.filter((g) => !g.paused && g.kind !== 'custom');
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [fade]);

  return (
    <Screen>
      <Animated.View style={{ opacity: fade, gap: 16 }}>
        <Title>Well done</Title>
        <Body>
          You have practised {today} {today === 1 ? 'minute' : 'minutes'} today.
        </Body>
        {goals.map((g) => {
          const p = goalProgress(g, data, now, data.settings.weekStart);
          return (
            <Card key={g.id}>
              <Heading>{displayTitle(g)}</Heading>
              <ProgressBar value={p.current / p.target} />
              <Body muted>{p.done ? `Done: ${progressLabel(g, p)}` : progressLabel(g, p)}</Body>
            </Card>
          );
        })}
        <Button label="Done" onPress={() => router.back()} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  clock: { fontSize: 48, fontVariant: ['tabular-nums'], fontWeight: '300' },
  circleBox: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 2 },
  breath: { fontSize: 20 },
  buttons: { flexDirection: 'row', gap: 12, justifyContent: 'center', paddingBottom: 12 },
});
```

`app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';
import { SoundsBootstrap } from '../src/features/sounds/SoundsBootstrap';

function AppStack() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SoundsBootstrap />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
```

- [ ] **Step 5: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 86 tests, and no type errors.

- [ ] **Step 6: Manual check on the phone**

Run `npx expo start` and open the development build from Task 8.

- [ ] The greeting fits the time of day. The last length used is preselected next time.
- [ ] Custom accepts 1 to 60 and turns away anything else.
- [ ] The circle grows for 4 seconds and shrinks for 6, with "Breathe in" and "Breathe out".
- [ ] The guide shows one step at a time when switched on.
- [ ] The bell rings at the start and the end. With bells off, it doesn't.
- [ ] The first Start with bells on asks for notification permission. If refused, a message explains the end bell may be late, once only.
- [ ] Start a 1-minute custom session, lock the screen at once: the bell rings at the end with the screen still locked.
- [ ] With "Use my current mix" on, the mix plays under the session and fades out over 5 seconds at the end.
- [ ] Pause and resume keep the right time. End before 1 minute says it won't be saved.
- [ ] "Well done" shows the minutes today and any practice goals' progress.
- [ ] The website runs a session too (no lock-screen bell there).

- [ ] **Step 7: Commit**

```bash
git add app test
git commit -m "Add the Practice start screen and the session screen"
```

---

### Task 11: Goals screens

**Files:**
- Replace: `app/(tabs)/goals.tsx`, `app/_layout.tsx`
- Create: `app/goal-edit.tsx`
- Test: `test/goals.screen.test.tsx`

**Interfaces:**
- Consumes: `goalProgress`, `pastProgress`, `progressLabel`, `displayTitle`, `periodLabel`, `checkForm`, `emptyForm`, `formFromGoal`, `goalFromForm` (Task 9); `useAppData`, `confirm`, `newId` and the UI components (Tasks 2 and 3).
- Produces: the route `/goal-edit` with an optional `id` param (no `id` adds a goal). A goal's kind can't change after it is created, so its history keeps its meaning. Deleting a goal also deletes its ticks.

- [ ] **Step 1: Write the failing screen test**

`test/goals.screen.test.tsx`:

```tsx
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Goals', () => {
  it('adds a practice goal with an automatic name', async () => {
    await renderRouter('./app', { initialUrl: '/goals' });
    await fireEvent.press(await screen.findByText('Add a goal'));
    await fireEvent.press(await screen.findByText('Save'));
    expect(await screen.findByText('Practise 10 minutes a day')).toBeTruthy();
    expect(screen.getByText('0 of 10 minutes')).toBeTruthy();
  });

  it('needs a name for your own goal, then lets you tick it off', async () => {
    await renderRouter('./app', { initialUrl: '/goals' });
    await fireEvent.press(await screen.findByText('Add a goal'));
    await fireEvent.press(await screen.findByText('My own goal'));
    await fireEvent.press(screen.getByText('Save'));
    expect(screen.getByText('Give this goal a name.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Goal name'), 'Walk outside');
    await fireEvent.changeText(screen.getByLabelText('Target'), '3');
    await fireEvent.press(screen.getByText('Save'));
    expect(await screen.findByText('Walk outside')).toBeTruthy();

    await fireEvent.press(screen.getByText('Mark done once'));
    expect(screen.getByText('1 of 3 times')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/goals`
Expected: FAIL, `Unable to find an element with text: Add a goal`.

- [ ] **Step 3: Write the Goals tab, the goal editor, and add the editor to the root layout**

`app/(tabs)/goals.tsx`:

```tsx
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Card, Heading, ProgressBar, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { goalProgress, progressLabel } from '../../src/features/goals/progress';
import { displayTitle } from '../../src/features/goals/labels';
import type { Goal } from '../../src/storage/types';

const PERIOD_NAMES = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' } as const;

export default function GoalsScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const now = new Date();
  const active = data.goals.filter((g) => !g.paused);
  const paused = data.goals.filter((g) => g.paused);

  function tick(goal: Goal) {
    update((d) => ({ ...d, ticks: [...d.ticks, { goalId: goal.id, time: new Date().toISOString() }] }));
  }

  function renderGoal(goal: Goal) {
    const p = goalProgress(goal, data, now, data.settings.weekStart);
    return (
      <Card key={goal.id}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Heading>{displayTitle(goal)}</Heading>
          <Text style={{ color: c.muted }}>{goal.paused ? 'Paused' : PERIOD_NAMES[goal.period]}</Text>
        </View>
        <ProgressBar value={p.current / p.target} />
        <Body muted>{p.done ? `Done: ${progressLabel(goal, p)}` : progressLabel(goal, p)}</Body>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {goal.kind === 'custom' && !goal.paused ? (
            <Button label="Mark done once" onPress={() => tick(goal)} />
          ) : null}
          <Button
            label="Edit"
            kind="secondary"
            onPress={() => router.push({ pathname: '/goal-edit', params: { id: goal.id } })}
          />
        </View>
      </Card>
    );
  }

  return (
    <Screen>
      <Title>Goals</Title>
      {data.goals.length === 0 ? (
        <Body muted>No goals yet. Add one to track your practice, or anything else you want to do regularly.</Body>
      ) : null}
      {active.map(renderGoal)}
      <Button label="Add a goal" onPress={() => router.push('/goal-edit')} />
      {paused.length > 0 ? (
        <>
          <Heading>Paused</Heading>
          {paused.map(renderGoal)}
        </>
      ) : null}
    </Screen>
  );
}
```

`app/goal-edit.tsx`:

```tsx
import { useMemo, useState } from 'react';
import { Text, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Button, Card, Choice, Heading, Screen, Title } from '../src/ui/components';
import { useColors } from '../src/theme/colors';
import { useAppData } from '../src/storage/DataProvider';
import { confirm } from '../src/ui/dialog';
import { newId } from '../src/storage/ids';
import { checkForm, emptyForm, formFromGoal, goalFromForm, type GoalForm } from '../src/features/goals/goalForm';
import { pastProgress, progressLabel } from '../src/features/goals/progress';
import { periodLabel } from '../src/features/goals/labels';
import type { GoalKind, Period } from '../src/storage/types';

const KIND_OPTIONS: { label: string; value: GoalKind }[] = [
  { label: 'Practice minutes', value: 'practiceMinutes' },
  { label: 'Practice sessions', value: 'practiceSessions' },
  { label: 'My own goal', value: 'custom' },
];
const PERIOD_OPTIONS: { label: string; value: Period }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];
const TARGET_LABEL: Record<GoalKind, string> = {
  practiceMinutes: 'Minutes',
  practiceSessions: 'Sessions',
  custom: 'Times',
};

export default function GoalEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update } = useAppData();
  const c = useColors();
  const existing = useMemo(() => data.goals.find((g) => g.id === id) ?? null, [data.goals, id]);
  const [form, setForm] = useState<GoalForm>(() => (existing ? formFromGoal(existing) : emptyForm()));
  const [error, setError] = useState('');
  const history = existing ? pastProgress(existing, data, new Date(), data.settings.weekStart, 7) : [];

  const inputStyle = { borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 10, color: c.text };
  const set = (patch: Partial<GoalForm>) => setForm((f) => ({ ...f, ...patch }));

  function save() {
    const result = checkForm(form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const goal = goalFromForm(form, result.target, existing, newId(), new Date());
    update((d) => ({
      ...d,
      goals: existing ? d.goals.map((g) => (g.id === goal.id ? goal : g)) : [...d.goals, goal],
    }));
    router.back();
  }

  function togglePause() {
    if (!existing) return;
    update((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === existing.id ? { ...g, paused: !g.paused } : g)),
    }));
    router.back();
  }

  async function remove() {
    if (!existing) return;
    const ok = await confirm('Delete this goal?', 'Its history will be deleted too. This cannot be undone.', 'Delete');
    if (!ok) return;
    update((d) => ({
      ...d,
      goals: d.goals.filter((g) => g.id !== existing.id),
      ticks: d.ticks.filter((t) => t.goalId !== existing.id),
    }));
    router.back();
  }

  return (
    <Screen>
      <Title>{existing ? 'Edit goal' : 'New goal'}</Title>

      <Card>
        <Heading>What to track</Heading>
        {existing ? (
          <Body muted>{KIND_OPTIONS.find((k) => k.value === existing.kind)?.label}</Body>
        ) : (
          <Choice options={KIND_OPTIONS} value={form.kind} onChange={(kind) => set({ kind })} />
        )}

        <Heading>{form.kind === 'custom' ? 'Name' : 'Name (optional)'}</Heading>
        <TextInput
          value={form.title}
          onChangeText={(title) => set({ title })}
          placeholder={form.kind === 'custom' ? 'For example, Walk outside' : 'Leave empty for an automatic name'}
          placeholderTextColor={c.muted}
          maxLength={60}
          accessibilityLabel="Goal name"
          style={inputStyle}
        />

        <Heading>{TARGET_LABEL[form.kind]}</Heading>
        <TextInput
          value={form.targetText}
          onChangeText={(targetText) => set({ targetText })}
          keyboardType="number-pad"
          maxLength={4}
          accessibilityLabel="Target"
          style={inputStyle}
        />

        <Heading>How often</Heading>
        <Choice options={PERIOD_OPTIONS} value={form.period} onChange={(period) => set({ period })} />

        {error ? <Text style={{ color: c.danger }}>{error}</Text> : null}
        <Button label="Save" onPress={save} />
        <Button label="Cancel" kind="secondary" onPress={() => router.back()} />
      </Card>

      {existing ? (
        <>
          <Card>
            <Heading>Past results</Heading>
            {history.length === 0 ? <Body muted>No past results yet.</Body> : null}
            {history.map((h) => (
              <Body key={h.range.start.toISOString()}>
                {periodLabel(h.range, existing.period)}: {progressLabel(existing, h)}
                {h.done ? ', done' : ''}
              </Body>
            ))}
          </Card>
          <Button label={existing.paused ? 'Resume goal' : 'Pause goal'} kind="secondary" onPress={togglePause} />
          <Button label="Delete goal" kind="danger" onPress={remove} />
        </>
      ) : null}
    </Screen>
  );
}
```

`app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DataProvider } from '../src/storage/DataProvider';
import { useColors, useIsDark } from '../src/theme/colors';
import { SoundsBootstrap } from '../src/features/sounds/SoundsBootstrap';

function AppStack() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SoundsBootstrap />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="session" options={{ gestureEnabled: false }} />
        <Stack.Screen name="goal-edit" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <DataProvider>
      <AppStack />
    </DataProvider>
  );
}
```

- [ ] **Step 4: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 88 tests, and no type errors.

- [ ] **Step 5: Manual check on the phone**

- [ ] Add a daily minutes goal, practise, and see its bar fill.
- [ ] Add a weekly own goal and tick it; the count goes up.
- [ ] Edit, pause and resume a goal. Paused goals move to the Paused list.
- [ ] Delete asks first, then removes the goal.
- [ ] After a day, week or month has passed, the editor's "Past results" lists it.
- [ ] Change the first day of the week in Profile (after Task 12) and check a weekly goal's count follows it.

- [ ] **Step 6: Commit**

```bash
git add app test
git commit -m "Add the Goals tab and goal editor"
```

---

### Task 12: Profile tab

**Files:**
- Create: `src/config.ts`
- Replace: `app/(tabs)/profile.tsx`
- Test: `test/profile.screen.test.tsx`

**Interfaces:**
- Consumes: `useAppData` and the UI components (Task 3); `SOUNDS`, `BELL` (Task 4).
- Produces: `APP_NAME`, `REPO_URL: string | null`, `SUPPORT_URL: string | null`. The support and source-code rows stay hidden while their address is `null`.

- [ ] **Step 1: Write the failing screen test**

`test/profile.screen.test.tsx`:

```tsx
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Profile', () => {
  it('uses the name in the Practice greeting', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    const box = await screen.findByLabelText('Your name');
    await fireEvent.changeText(box, 'Dipto');
    await fireEvent(box, 'blur');
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    expect(await screen.findByText(/, Dipto$/)).toBeTruthy();
  });

  it('shows the sound credits', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    expect(await screen.findByText('Sound credits')).toBeTruthy();
  });

  it('uses the default length from Profile on the Practice tab', async () => {
    // Open Practice first, so the test shows it follows a change made while it was open.
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Start')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Profile')[0]);
    await fireEvent.press(await screen.findByText('15 min'));
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    await fireEvent.press(await screen.findByText('Start'));
    expect(await screen.findByText('15:00')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/profile`
Expected: FAIL, `Unable to find an element with accessibility label: Your name`.

- [ ] **Step 3: Write the settings file and the Profile tab**

`src/config.ts`:

```ts
/** App-wide settings. Fill REPO_URL and SUPPORT_URL in when they exist; their rows stay hidden while null. */
export const APP_NAME = 'Mindfulness';
export const REPO_URL: string | null = null;
export const SUPPORT_URL: string | null = null;
```

`app/(tabs)/profile.tsx`:

```tsx
import { useState } from 'react';
import { Linking, Switch, TextInput } from 'react-native';
import Constants from 'expo-constants';
import { Body, Button, Card, Choice, Heading, Row, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { APP_NAME, REPO_URL, SUPPORT_URL } from '../../src/config';
import { BELL, SOUNDS } from '../../src/features/sounds/catalog';
import type { ThemeChoice, WeekStart } from '../../src/storage/types';

const THEMES: { label: string; value: ThemeChoice }[] = [
  { label: 'Follow phone', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];
const WEEK_STARTS: { label: string; value: WeekStart }[] = [
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
];
const LENGTHS = [5, 10, 15, 20].map((m) => ({ label: `${m} min`, value: m }));

export default function ProfileScreen() {
  const { data, update } = useAppData();
  const c = useColors();
  const [name, setName] = useState(data.profile.name);

  const setSettings = (patch: Partial<typeof data.settings>) =>
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <Title>Profile</Title>

      <Card>
        <Heading>Your name</Heading>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          onBlur={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          placeholder="Used in your greeting"
          placeholderTextColor={c.muted}
          maxLength={40}
          accessibilityLabel="Your name"
          style={{ borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 10, color: c.text }}
        />
      </Card>

      <Card>
        <Heading>Appearance</Heading>
        <Choice options={THEMES} value={data.settings.theme} onChange={(theme) => setSettings({ theme })} />
        <Heading>Week starts on</Heading>
        <Choice options={WEEK_STARTS} value={data.settings.weekStart} onChange={(weekStart) => setSettings({ weekStart })} />
      </Card>

      <Card>
        <Heading>Default session length</Heading>
        <Choice
          options={LENGTHS}
          value={LENGTHS.some((l) => l.value === data.settings.defaultLength) ? data.settings.defaultLength : null}
          onChange={(defaultLength) => setSettings({ defaultLength })}
        />
        <Row label="Bells on by default">
          <Switch
            value={data.settings.bellsOn}
            onValueChange={(bellsOn) => setSettings({ bellsOn })}
            accessibilityLabel="Bells on by default"
          />
        </Row>
      </Card>

      <Card>
        <Heading>Sound credits</Heading>
        {SOUNDS.map((s) => (
          <Body key={s.id} muted>
            {s.credit}
          </Body>
        ))}
        <Body muted>{BELL.credit}</Body>
      </Card>

      {SUPPORT_URL ? (
        <Card>
          <Heading>Support the developer</Heading>
          <Body muted>{APP_NAME} is free, with no ads. If it helps you, you can support it with an optional gift.</Body>
          <Button label="Open the support page" kind="secondary" onPress={() => Linking.openURL(SUPPORT_URL as string)} />
        </Card>
      ) : null}

      <Card>
        <Heading>About</Heading>
        <Body muted>
          {APP_NAME}
          {version ? ` ${version}` : ''}. Free and open source under the MIT License.
        </Body>
        {REPO_URL ? <Button label="Source code" kind="secondary" onPress={() => Linking.openURL(REPO_URL as string)} /> : null}
      </Card>
    </Screen>
  );
}
```

- [ ] **Step 4: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 91 tests, and no type errors.

- [ ] **Step 5: Manual check on the phone**

- [ ] The name appears in the Practice greeting.
- [ ] Theme: "Follow phone", "Light" and "Dark" each change the whole app at once.
- [ ] The default length and bell setting are used on the Practice tab.
- [ ] Every sound's credit and the bell's credit are listed.
- [ ] About shows the app's version.

- [ ] **Step 6: Commit**

```bash
git add app src test
git commit -m "Add the Profile tab"
```

---

### Task 13: Backup file format

**Files:**
- Create: `src/features/backup/backup.ts`, test `src/features/backup/backup.test.ts`

**Interfaces:**
- Consumes: `AppData`, `isAppData`, `defaultData` (Task 2).
- Produces: `BACKUP_APP_ID = 'mindfulness-app'`, `SCHEMA_VERSION = 1`, `BackupFile { app; schemaVersion; exportedAt; data }`, `ParseResult = { ok: true; data: AppData } | { ok: false; reason: 'notJson' | 'notOurs' | 'tooNew' | 'invalid' }`, `makeBackup(data, now)`, `backupText(data, now): string`, `backupFileName(now): string` (`mindfulness-backup-YYYY-MM-DD.json`, local date), `parseBackup(text): ParseResult`, `IMPORT_ERROR_MESSAGES`.

A backup from an older `schemaVersion` is upgraded step by step through `MIGRATIONS` (empty for now, since version 1 is the first). One from a newer version is turned away.

- [ ] **Step 1: Write the failing test**

`src/features/backup/backup.test.ts`:

```ts
import { backupText, backupFileName, parseBackup, makeBackup, SCHEMA_VERSION } from './backup';
import { defaultData } from '../../storage/defaults';

const now = new Date(2026, 11, 15, 20, 30);

function sampleData() {
  const data = defaultData();
  data.profile.name = 'Dipto';
  data.sessions.push({ id: 's1', startedAt: '2026-12-15T07:00:00.000Z', plannedMinutes: 10, actualMinutes: 10, completed: true });
  return data;
}

describe('backup', () => {
  it('round-trips: export then import gives the same data', () => {
    const data = sampleData();
    expect(parseBackup(backupText(data, now))).toEqual({ ok: true, data });
  });

  it('writes the header', () => {
    const file = makeBackup(sampleData(), now);
    expect(file.app).toBe('mindfulness-app');
    expect(file.schemaVersion).toBe(SCHEMA_VERSION);
    expect(file.exportedAt).toBe(now.toISOString());
  });

  it('names the file with the local date', () => {
    expect(backupFileName(now)).toBe('mindfulness-backup-2026-12-15.json');
  });

  it('turns away text that is not JSON', () => {
    expect(parseBackup('{oops')).toEqual({ ok: false, reason: 'notJson' });
  });

  it('turns away JSON from another app', () => {
    expect(parseBackup(JSON.stringify({ app: 'other', schemaVersion: 1, data: {} }))).toEqual({ ok: false, reason: 'notOurs' });
    expect(parseBackup('[1,2]')).toEqual({ ok: false, reason: 'notOurs' });
  });

  it('turns away a newer schema version', () => {
    const file = { ...makeBackup(sampleData(), now), schemaVersion: SCHEMA_VERSION + 1 };
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'tooNew' });
  });

  it('turns away a backup with damaged data', () => {
    const file: any = makeBackup(sampleData(), now);
    file.data.goals = 'nope';
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'invalid' });
  });

  it('turns away a missing schema version', () => {
    const file: any = makeBackup(sampleData(), now);
    delete file.schemaVersion;
    expect(parseBackup(JSON.stringify(file))).toEqual({ ok: false, reason: 'invalid' });
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest src/features/backup`
Expected: FAIL, `Cannot find module './backup'`.

- [ ] **Step 3: Write the backup format**

`src/features/backup/backup.ts`:

```ts
import type { AppData } from '../../storage/types';
import { isAppData } from '../../storage/validate';

export const BACKUP_APP_ID = 'mindfulness-app';
export const SCHEMA_VERSION = 1;

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;
  data: AppData;
}

export type ParseResult =
  | { ok: true; data: AppData }
  | { ok: false; reason: 'notJson' | 'notOurs' | 'tooNew' | 'invalid' };

/**
 * Upgrades data from an older schema version to the next one.
 * Key N upgrades version N to version N + 1. Version 1 is the first, so there are none yet.
 */
const MIGRATIONS: Record<number, (data: unknown) => unknown> = {};

export function makeBackup(data: AppData, now: Date): BackupFile {
  return { app: BACKUP_APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), data };
}

export function backupText(data: AppData, now: Date): string {
  return JSON.stringify(makeBackup(data, now), null, 2);
}

/** e.g. mindfulness-backup-2026-12-15.json, using the local date. */
export function backupFileName(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `mindfulness-backup-${y}-${m}-${d}.json`;
}

export function parseBackup(text: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'notJson' };
  }
  if (typeof parsed !== 'object' || parsed === null || (parsed as { app?: unknown }).app !== BACKUP_APP_ID) {
    return { ok: false, reason: 'notOurs' };
  }
  const file = parsed as { schemaVersion?: unknown; data?: unknown };
  const version = file.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, reason: 'invalid' };
  }
  if (version > SCHEMA_VERSION) return { ok: false, reason: 'tooNew' };
  let data = file.data;
  for (let v = version; v < SCHEMA_VERSION; v++) {
    const step = MIGRATIONS[v];
    if (!step) return { ok: false, reason: 'invalid' };
    data = step(data);
  }
  return isAppData(data) ? { ok: true, data } : { ok: false, reason: 'invalid' };
}

export const IMPORT_ERROR_MESSAGES: Record<Exclude<ParseResult, { ok: true }>['reason'], string> = {
  notJson: "This file can't be read. It may be damaged. Nothing was changed.",
  notOurs: "This file isn't a backup from this app. Nothing was changed.",
  tooNew: 'This backup comes from a newer version of the app. Update the app, then try again. Nothing was changed.',
  invalid: "This backup is incomplete or damaged. Nothing was changed.",
};
```

- [ ] **Step 4: Run it to see it pass, with the type check**

Run: `npx jest src/features/backup && npx tsc --noEmit`
Expected: PASS, 8 tests, and no type errors.

- [ ] **Step 5: Commit**

```bash
git add src/features/backup
git commit -m "Add the backup file format with validation"
```

---

### Task 14: Export and import

**Files:**
- Create: `src/features/backup/backupIo.ts`
- Replace: `app/(tabs)/profile.tsx` (adds the Backup card)
- Test: `test/profile.screen.test.tsx`

**Interfaces:**
- Consumes: `backupText`, `backupFileName`, `parseBackup`, `IMPORT_ERROR_MESSAGES` (Task 13); `mixPlayer`, `knownOnly` (Tasks 6 and 7); `replaceAll` (Task 3).
- Produces: `exportBackup(data: AppData): Promise<void>` (a download on the web; a file in the cache folder shared through the share sheet on Android) and `pickBackupText(): Promise<string | null>` (`null` when the person cancels).

The file picker allows any file type, because Android pickers often don't tag `.json` files as JSON; `parseBackup` checks the content instead.

- [ ] **Step 1: Update the screen test**

`test/profile.screen.test.tsx`:

```tsx
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('Profile', () => {
  it('uses the name in the Practice greeting', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    const box = await screen.findByLabelText('Your name');
    await fireEvent.changeText(box, 'Dipto');
    await fireEvent(box, 'blur');
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    expect(await screen.findByText(/, Dipto$/)).toBeTruthy();
  });

  it('shows the backup buttons and sound credits', async () => {
    await renderRouter('./app', { initialUrl: '/profile' });
    expect(await screen.findByText('Export backup')).toBeTruthy();
    expect(screen.getByText('Import backup')).toBeTruthy();
    expect(screen.getByText('Sound credits')).toBeTruthy();
  });

  it('uses the default length from Profile on the Practice tab', async () => {
    // Open Practice first, so the test shows it follows a change made while it was open.
    await renderRouter('./app', { initialUrl: '/' });
    expect(await screen.findByText('Start')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Profile')[0]);
    await fireEvent.press(await screen.findByText('15 min'));
    await fireEvent.press(screen.getAllByText('Practice')[0]);
    await fireEvent.press(await screen.findByText('Start'));
    expect(await screen.findByText('15:00')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx jest test/profile`
Expected: FAIL, `Unable to find an element with text: Export backup`.

- [ ] **Step 3: Write export and import, and add the Backup card**

`src/features/backup/backupIo.ts`:

```ts
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { File as FsFile, Paths } from 'expo-file-system';
import type { AppData } from '../../storage/types';
import { backupFileName, backupText } from './backup';

/** Saves a backup: a download on the web, the share sheet on Android. */
export async function exportBackup(data: AppData): Promise<void> {
  const now = new Date();
  const name = backupFileName(now);
  const text = backupText(data, now);

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const file = new FsFile(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup' });
}

/** Lets the person pick a backup file. Resolves to its text, or null if they cancelled. */
export async function pickBackupText(): Promise<string | null> {
  // Android file pickers often don't tag .json files as JSON, so any file is allowed and the content is checked instead.
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (Platform.OS === 'web' && asset.file) return asset.file.text();
  return new FsFile(asset.uri).text();
}
```

`app/(tabs)/profile.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { Linking, Switch, TextInput } from 'react-native';
import Constants from 'expo-constants';
import { Body, Button, Card, Choice, Heading, Row, Screen, Title } from '../../src/ui/components';
import { useColors } from '../../src/theme/colors';
import { useAppData } from '../../src/storage/DataProvider';
import { confirm, notify } from '../../src/ui/dialog';
import { APP_NAME, REPO_URL, SUPPORT_URL } from '../../src/config';
import { exportBackup, pickBackupText } from '../../src/features/backup/backupIo';
import { IMPORT_ERROR_MESSAGES, parseBackup } from '../../src/features/backup/backup';
import { mixPlayer } from '../../src/features/sounds/mixPlayerInstance';
import { knownOnly } from '../../src/features/sounds/mix';
import { BELL, SOUNDS, SOUND_IDS } from '../../src/features/sounds/catalog';
import type { ThemeChoice, WeekStart } from '../../src/storage/types';

const THEMES: { label: string; value: ThemeChoice }[] = [
  { label: 'Follow phone', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];
const WEEK_STARTS: { label: string; value: WeekStart }[] = [
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
];
const LENGTHS = [5, 10, 15, 20].map((m) => ({ label: `${m} min`, value: m }));

export default function ProfileScreen() {
  const { data, update, replaceAll } = useAppData();
  const c = useColors();
  const [name, setName] = useState(data.profile.name);
  const [busy, setBusy] = useState(false);

  // Keeps the box in step after an import replaces everything.
  useEffect(() => setName(data.profile.name), [data.profile.name]);

  const setSettings = (patch: Partial<typeof data.settings>) =>
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  async function onExport() {
    setBusy(true);
    try {
      await exportBackup(data);
    } catch {
      notify("Couldn't create the backup", 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function onImport() {
    setBusy(true);
    try {
      const text = await pickBackupText();
      if (text === null) return;
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        notify("Couldn't import", IMPORT_ERROR_MESSAGES[parsed.reason]);
        return;
      }
      const ok = await confirm(
        'Replace everything?',
        'Importing replaces all your goals, history, mix and settings on this device with the ones in the backup.',
        'Replace',
      );
      if (!ok) return;
      replaceAll(parsed.data);
      mixPlayer.stop();
      mixPlayer.apply(knownOnly(parsed.data.lastMix, SOUND_IDS));
      notify('Import complete', 'Your backup has been restored.');
    } catch {
      notify("Couldn't import", "This file can't be read. Nothing was changed.");
    } finally {
      setBusy(false);
    }
  }

  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <Title>Profile</Title>

      <Card>
        <Heading>Your name</Heading>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          onBlur={() => update((d) => ({ ...d, profile: { ...d.profile, name: name.trim() } }))}
          placeholder="Used in your greeting"
          placeholderTextColor={c.muted}
          maxLength={40}
          accessibilityLabel="Your name"
          style={{ borderWidth: 1, borderColor: c.border, borderRadius: 10, padding: 10, color: c.text }}
        />
      </Card>

      <Card>
        <Heading>Appearance</Heading>
        <Choice options={THEMES} value={data.settings.theme} onChange={(theme) => setSettings({ theme })} />
        <Heading>Week starts on</Heading>
        <Choice options={WEEK_STARTS} value={data.settings.weekStart} onChange={(weekStart) => setSettings({ weekStart })} />
      </Card>

      <Card>
        <Heading>Default session length</Heading>
        <Choice
          options={LENGTHS}
          value={LENGTHS.some((l) => l.value === data.settings.defaultLength) ? data.settings.defaultLength : null}
          onChange={(defaultLength) => setSettings({ defaultLength })}
        />
        <Row label="Bells on by default">
          <Switch
            value={data.settings.bellsOn}
            onValueChange={(bellsOn) => setSettings({ bellsOn })}
            accessibilityLabel="Bells on by default"
          />
        </Row>
      </Card>

      <Card>
        <Heading>Backup</Heading>
        <Body muted>
          Your data stays on this device. Save a backup file to move it to another device or keep it safe.
        </Body>
        <Button label="Export backup" onPress={onExport} disabled={busy} />
        <Button label="Import backup" kind="secondary" onPress={onImport} disabled={busy} />
      </Card>

      <Card>
        <Heading>Sound credits</Heading>
        {SOUNDS.map((s) => (
          <Body key={s.id} muted>
            {s.credit}
          </Body>
        ))}
        <Body muted>{BELL.credit}</Body>
      </Card>

      {SUPPORT_URL ? (
        <Card>
          <Heading>Support the developer</Heading>
          <Body muted>{APP_NAME} is free, with no ads. If it helps you, you can support it with an optional gift.</Body>
          <Button label="Open the support page" kind="secondary" onPress={() => Linking.openURL(SUPPORT_URL as string)} />
        </Card>
      ) : null}

      <Card>
        <Heading>About</Heading>
        <Body muted>
          {APP_NAME}
          {version ? ` ${version}` : ''}. Free and open source under the MIT License.
        </Body>
        {REPO_URL ? <Button label="Source code" kind="secondary" onPress={() => Linking.openURL(REPO_URL as string)} /> : null}
      </Card>
    </Screen>
  );
}
```

- [ ] **Step 4: Run all tests and the type check**

Run: `npm test -- --ci && npx tsc --noEmit`
Expected: PASS, 99 tests, and no type errors.

- [ ] **Step 5: Manual check on the phone and the web**

- [ ] Android: Export opens the share sheet with `mindfulness-backup-` and today's date; save it to Files or Drive.
- [ ] Android: change a goal, then Import that file: it asks first, then everything is back as exported, including the mix.
- [ ] Import a photo or another JSON file: it says the file isn't a backup and nothing changes.
- [ ] Web: Export downloads the file; Import from the downloaded file works.
- [ ] Move a backup from the phone to the website and back.

- [ ] **Step 6: Commit**

```bash
git add app src test
git commit -m "Add backup export and import"
```

---

### Task 15: Release on GitHub

**Files:**
- Create: `README.md`, `.github/workflows/pages.yml`
- Modify: `app.json` (`name`, `slug`, `android.package`, `experiments.baseUrl`), `src/config.ts` (`APP_NAME`, `REPO_URL`, `SUPPORT_URL`)

**Interfaces:**
- Consumes: the whole app.
- Produces: a public repository, a website on GitHub Pages that updates on every push to `main`, and a signed APK on a GitHub Release.

- [ ] **Step 1: Choose the final names**

**Dipto:** decide three things and tell Claude Code:
1. The app's name (shown under the icon and in the app).
2. The Android package name, in reverse-domain form, for example `io.github.yourname.mindfulness`. It is registered with Google and can never change after the first public release.
3. The GitHub repository name, for example `mindfulness-app`, and the support page address (for example a GitHub Sponsors page), if there is one.

Then Claude Code updates:
- `app.json`: `"name"` to the app's name, `"slug"` to the repository name, `"android": { "package": … }` to the package name, and `"experiments": { "baseUrl": "/<repository name>" }`.
- `src/config.ts`: `APP_NAME`, `REPO_URL` (`https://github.com/<user>/<repository>`) and `SUPPORT_URL` (or leave `null`).

- [ ] **Step 2: Write the README and the website workflow**

`README.md`:

````markdown
# Mindfulness

A simple, free app for daily mindfulness practice, for Android and the web.

- **Practice:** a timer with a breathing circle, an optional written guide and bells.
- **Sounds:** mix up to 3 calming sounds, each with its own volume. They keep playing with the screen locked on Android.
- **Goals:** daily, weekly and monthly goals, filled in from your practice or ticked off by hand.
- **Profile:** your name, theme, defaults, and a backup file you can export and import.

No ads, no account, no tracking. Everything stays on your device.

## Install

- **Android:** download the APK from the latest [release](../../releases) and open it on your phone.
- **Web:** open the website linked in this repository's About section.

## Build it yourself

You need Node.js (LTS) and npm.

```bash
npm ci
npm test -- --ci          # run the tests
npx expo start --web      # run the website locally
```

For Android you need a development build, made with EAS Build:

```bash
npx eas-cli@latest build --profile development --platform android
npx expo start            # then open the app installed from that build
```

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Sounds: CC0, with sources listed in [CREDITS.md](CREDITS.md).
````

`.github/workflows/pages.yml`:

```yaml
name: Website

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm test -- --ci
      - run: npx expo export --platform web
      # Pages has no server routing, so any other address serves the app page, which then shows the right screen.
      - run: cp dist/index.html dist/404.html
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

- [ ] **Step 3: Check the website build locally**

Run: `npm test -- --ci && npx tsc --noEmit && npx expo export --platform web`
Expected: tests pass, no type errors, and the export ends with `Exported: dist`.

- [ ] **Step 4: Commit and publish the repository**

```bash
git add -A
git commit -m "Add README and the website workflow; set the final app name"
```

**Dipto:** create a new public repository on GitHub with the chosen name (no README, licence or .gitignore, since the project has them), then:

```bash
git remote add origin https://github.com/<user>/<repository>.git
git push -u origin main
```

On GitHub, open the repository's **Settings → Pages** and set **Source** to **GitHub Actions**. Then open **Actions**, run the "Website" workflow once (or push again), and wait for it to finish. The site is at `https://<user>.github.io/<repository>/`. Add that address to the repository's About section.

- [ ] **Step 5: Android developer verification**

Google's checks on apps installed from outside the Play Store begin rolling out globally from January 2027. Without verification, people must go through a one-time setup with a 24-hour wait before the app installs.

**Dipto:**
1. Get the release signing certificate's SHA-256 fingerprint: run `npx eas-cli@latest credentials -p android`, choose the release build profile (`release-apk`), and let EAS create a keystore for the new package name if it asks. It shows the SHA-256 fingerprint.
2. In the same tool, download a copy of the keystore and keep it somewhere safe outside the repository. Without it, future updates can't install over this version.
3. Sign up for the Android Developer Console, verify your identity, and register the package name with that SHA-256 fingerprint. Check whether the console charges a fee before paying anything; this plan hasn't been able to confirm it.

- [ ] **Step 6: Build the release APK**

**Dipto:**

```bash
npx eas-cli@latest build --profile release-apk --platform android
```

Download the APK from the link it prints and rename it, for example `mindfulness-1.0.0.apk`. Install it on the phone (uninstall the development build first if Android refuses) and repeat the manual checks from Tasks 7, 10, 11, 12 and 14.

- [ ] **Step 7: Publish the GitHub Release**

**Dipto:** on GitHub, open **Releases → Draft a new release**, create the tag `v1.0.0`, use the title `1.0.0`, describe the app in a few lines, attach the APK, and publish. Or from the terminal, with the GitHub CLI signed in:

```bash
gh release create v1.0.0 mindfulness-1.0.0.apk --title "1.0.0" --notes "First release: Practice, Sounds, Goals and Profile."
```

- [ ] **Step 8: Final check**

- [ ] The website opens at the Pages address and every tab works.
- [ ] The APK from the release page installs on a phone that hasn't had the app before.
- [ ] The README's links to the releases, `LICENSE` and `CREDITS.md` work.

---

## Design coverage

| Design section | Task |
| --- | --- |
| 1 Goals: Android APK on GitHub Releases, website on GitHub Pages, no sign-in, backup file | 15, 13, 14 |
| 3 App structure: four tabs, feature folders, one storage module | 3, and the file map above |
| 4.1 Practice: lengths, switches, mix, circle 4 s / 6 s, guide, bells, timer from start time, Android end bell, 5 s fade, saving rule, "Well done" | 5, 8, 10 |
| 4.2 Sounds: 6 to 8 CC0 sounds, up to 3 mixed, volumes, Stop, clean loops, background on Android, web, saved mix not autoplayed | 4, 6, 7 |
| 4.3 Goals: practice goals in minutes or sessions, own goals with ticks, daily, weekly, monthly, first day of week, progress bar, add, edit, pause, delete with confirmation, past periods | 9, 11 |
| 4.4 Profile: name, theme, first day of week, default length and bell, export and import, credits, support link, about | 12, 14 |
| 5 Data and backup | 2, 13, 14 |
| 6 When something goes wrong: bad backups turned away, older versions upgraded, unavailable sounds, unreadable saved data, notification permission refused | 13, 7, 3, 10 |
| 7 Testing: automatic tests for timer, goals, backup and the 3-sound limit; manual phone checks | every task |
| 8 Release: MIT, README, CREDITS, Pages, signed APK, key kept private, developer verification | 1, 4, 15 |
| 9 Claude Code workflow: CLAUDE.md, tests before every commit | 1 |
| 10 Open decisions: app and package name, final sound list | 15, 4 |

Small differences from the design, chosen while writing the plan:
- The Practice tab's file is `app/(tabs)/index.tsx` rather than `practice.tsx`, so it opens first.
- Screens save through `useAppData().update(...)` rather than the example names `recordSession` and `getSessions` in the design's section 3. All saving still goes through `src/storage/`.
- Sounds are WAV files rather than compressed ones, so they loop without a gap.
- Screens live in `app/` (Expo Router needs them there), so there is no `src/features/profile/` folder; the Profile screen is `app/(tabs)/profile.tsx`, and the goal editor and the running session are their own screens, `app/goal-edit.tsx` and `app/session.tsx`.
- The Profile tab offers Saturday, Sunday and Monday as the first day of the week. Saved data and backups accept any day.
- "Written guide" starts off on every session (`guideDefault` in saved data); the Profile tab doesn't show a setting for it, since the design lists only the default length and the bell.
