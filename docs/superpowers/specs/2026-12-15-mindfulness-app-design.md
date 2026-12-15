# Mindfulness app: design

Date: 2026-12-15
Owner: Dipto
Status: design agreed in conversation, waiting for review of this written version

## 1. What we are building

A simple, ad-free app for daily mindfulness practice, for the public, released as an open-source project on GitHub. One codebase produces two things:

- an Android app, downloaded as an APK file from GitHub Releases
- a website, hosted on GitHub Pages

There is no sign-in and no server. Everything a person creates stays on their own device. A backup file moves their data between devices.

### Goals for the first release

- Daily practice: a timer with a breathing circle and bells, plus an optional written guide.
- Soothing sounds: built-in ambient sounds that can be mixed, up to 3 at once.
- Goals: daily, weekly and monthly goals with progress.
- Profile: name, settings, backup import and export, sound credits and a support link.

### Not in the first release

- Accounts, sign-in or cloud sync
- Google Play or any other app store
- iPhone app (Expo can add it later from the same code)
- Ads, analytics, tracking or any network calls other than opening the support link
- Recorded voice-guided meditations
- Reminders or notifications other than the end-of-session bell backup described in section 4.1
- Saved, named sound mixes (only the last mix is remembered)

## 2. Decisions and why

| Decision | Choice | Reason |
| --- | --- | --- |
| Audience | The public | Dipto's choice |
| Framework | Expo (React Native) with TypeScript | One codebase for Android and web; sounds and timers keep running on Android with the screen locked; close to the Next.js Dipto already uses |
| Accounts | None; data stays on the device | Dipto's choice; no server to run or pay for |
| Moving data | One backup file, export and import | Dipto's choice |
| Sounds | Free-licence files (CC0 or a licence that allows sharing and use in apps) | Dipto's choice; costs nothing and is safe in a public repository |
| Sound playback | Mixing, up to 3 sounds at once | Dipto asked for mixing in the first release |
| Release | Open source on GitHub; MIT licence | Dipto's choice of GitHub; MIT is the suggested licence and was accepted with the release plan |
| Support link | A GitHub Sponsors (or similar) page, opened in the browser | Ad free with an optional way to support the developer |

## 3. App structure

Four tabs at the bottom of the screen, one for each part. Each part is a self-contained feature folder with its own screen, logic and tests, and all parts save through one shared storage module.

```
app/
  _layout.tsx              root layout, theme
  (tabs)/
    _layout.tsx            tab bar
    practice.tsx           Practice tab
    sounds.tsx             Sounds tab
    goals.tsx              Goals tab
    profile.tsx            Profile tab
src/
  features/
    practice/              timer, breathing circle, guide, session finish
    sounds/                sound list, mixer, playback engine
    goals/                 goal list, goal editor, progress math
    profile/               settings screen, credits screen
    backup/                export, import, validation
  storage/                 one typed store for all saved data
  theme/                   colours, light and dark
assets/
  sounds/                  ambient loops
  bells/                   start and end bell
  guide/                   written guide steps (text)
CREDITS.md                 source and licence for every sound
LICENSE                    MIT
```

Each feature talks to the others only through small, named functions. Example: Practice calls `recordSession(...)` from storage when a session finishes, and Goals reads sessions through `getSessions(range)`. Neither knows how the other works inside.

## 4. Features

### 4.1 Practice

Start screen:
- Length choices: 5, 10, 15 and 20 minutes, plus a custom length from 1 to 60 minutes. The last length used is preselected.
- Switches: "Written guide" (off by default), "Bells" (on by default).
- Optional background sound: "Use my current mix" (off by default). When on, the mix from the Sounds tab plays under the session.
- A Start button.

During a session:
- A breathing circle that grows for 4 seconds (breathe in) and shrinks for 6 seconds (breathe out), with the words "Breathe in" and "Breathe out".
- Time remaining, shown large.
- Pause, resume and end buttons.
- If the written guide is on, one short step at a time is shown under the circle. The steps are spread evenly across the session. The first release ships one guide of 6 steps (text in `assets/guide/`), for example "Settle into a comfortable position" and "Notice the feeling of your breath".
- A bell sounds at the start and at the end, if bells are on.
- Time is worked out from the start time, not by counting ticks, so the timer stays right when the app is in the background.
- On Android the end bell must sound with the screen locked. The app keeps its audio active during a session and also schedules a local notification with the bell sound for the end time as a backup. If the person ends early, the notification is cancelled.
- A background sound fades out over 5 seconds when the session ends.

Finishing:
- A session counts as finished when the timer reaches zero, or when the person ends it early after at least 1 minute. It is saved with start time, planned length, actual minutes and whether it finished fully.
- A short "Well done" screen shows minutes today and progress on practice goals.

### 4.2 Sounds

- About 6 to 8 built-in sounds, for example cool breeze, birds chirping, rain, flowing stream, gentle hymn or chant, and soft wind chimes. The exact list depends on which free-licence files are found; each must allow sharing and use in apps.
- All sounds are bundled with the app and work offline.
- Tap a sound to add it to the mix or remove it. Up to 3 sounds play at once. Tapping a fourth shows a short message that the mix is full.
- Each playing sound has its own volume slider. One Stop button stops the whole mix.
- Each sound loops without an audible gap. Files are trimmed to clean loop points before they are added.
- On Android, the mix keeps playing when the screen locks or another app is opened, and can be stopped from the media notification.
- On the website, the mix plays while the page is open.
- The current mix (which sounds and their volumes) is saved and restored the next time the app opens, but does not start playing by itself.

### 4.3 Goals

Two kinds of goal:
- Practice goals, filled in automatically from finished sessions. Measured in minutes ("10 minutes a day") or in sessions ("5 sessions a week").
- Your own goals, with any text ("No phone before bed") and a target number of ticks per period. The person ticks them off by hand.

Each goal has a period: daily, weekly or monthly.
- Daily resets at local midnight.
- Weekly resets at the start of the week. The first day of the week is a Profile setting, Monday by default.
- Monthly resets on the 1st.

The Goals tab shows each goal with a progress bar for the current period (for example 6 of 10 minutes). A goal can be added, edited, paused or deleted; deleting asks for confirmation. Past periods are kept so the person can see how earlier days, weeks and months went, as a simple list.

### 4.4 Profile

- Display name (optional, used in the greeting).
- Theme: follow the phone, light or dark.
- First day of the week.
- Default session length and default bell setting.
- Export backup and import backup (section 5).
- Sound credits: the list from `CREDITS.md`.
- Support the developer: opens the support page in the browser. Nothing in the app changes for people who support.
- About: app version, MIT licence and a link to the GitHub repository.

## 5. Data and backup

All data is saved on the device through the storage module (AsyncStorage, which works on Android and on the web). The data is small: settings, goals, ticks, sessions and the last mix.

Saved data:
- `profile`: name
- `settings`: theme, weekStart, defaultLength, bellsOn, guideDefault
- `goals`: id, kind (practiceMinutes, practiceSessions, custom), title, target, period, paused, createdAt
- `ticks`: goalId, time (for custom goals)
- `sessions`: id, startedAt, plannedMinutes, actualMinutes, completed
- `lastMix`: up to 3 entries of soundId and volume

Backup file:
- One JSON file named like `mindfulness-backup-2026-12-15.json`.
- Contains a header (`app` name, `schemaVersion` starting at 1, `exportedAt`) and all saved data above. Sounds are not included, since they come with the app.
- Android: export opens the share sheet so the file can be saved to Files, Drive or sent to another device. Import opens the file picker.
- Web: export downloads the file. Import uses a file picker.
- Importing replaces everything on the device, after a confirmation that says what will be replaced.

## 6. When something goes wrong

- Backup file that is damaged, not from this app, or has a newer `schemaVersion` than the app understands: turned away with a clear message. Nothing on the device changes.
- Older `schemaVersion`: upgraded step by step on import.
- A sound fails to load: that sound shows as unavailable; the others keep playing.
- Saved data that cannot be read on start: the app starts with defaults and offers to import a backup, instead of crashing.
- Notifications permission refused on Android: the session still works; the end bell relies on the app staying active, and the start screen says so once.

## 7. Testing

- Automatic tests (Jest and React Native Testing Library) for the logic that is easy to get wrong: timer maths, goal periods and progress (including week start and month ends), backup export, validation and import, and the mixer's 3-sound limit.
- Claude Code runs the tests after every feature and before every commit.
- Manual checks on a real Android phone using a development build, for anything tests cannot see: background audio with the screen locked, the end bell, gapless loops, and the look of each screen in light and dark themes. Each feature in the plan ends with a short manual checklist.
- The website is checked in Chrome on a computer and on a phone.

## 8. Release

- Public GitHub repository with the MIT licence, a README explaining what the app does and how to build it, and `CREDITS.md`.
- Website: built with Expo's web export and published to GitHub Pages automatically by GitHub Actions on each push to the main branch.
- Android: a signed APK attached to each GitHub Release. Built with Expo's build tools; the signing key is kept private and never committed.
- Android developer verification: Google's developer site says checks on apps installed from outside the Play Store, including direct downloads, begin rolling out globally from January 2027 (Android Developers blog, 19 November 2026). Apps from unverified developers then need a one-time setup with a 24-hour wait before they install. To avoid that, Dipto verifies his identity and registers the app's package name in Google's Android Developer Console before the first public release. Whether that console charges a fee has not been checked yet; check it when signing up.
- Every sound file in the repository must have a licence that allows sharing it publicly and using it in an app, recorded in `CREDITS.md`.

## 9. How the work is done with Claude Code

1. This design is reviewed and approved.
2. Claude Code turns it into a step-by-step build plan, one feature at a time, each with its tests and manual checklist.
3. A `CLAUDE.md` file in the repository records the rules for the project: TypeScript, folder layout, run tests before every commit, no network calls, no ads.
4. For each feature, Claude Code writes the tests first, builds the feature, runs the tests and commits. Dipto then tries the feature on his phone before the next one starts.
5. Suggested build order: project setup and storage, Practice timer, Sounds and mixing, Practice with background sound, Goals, Profile, Backup, release setup.

## 10. Decisions still open

- App name and Android package name. Needed before the first public release, because the package name is registered with Google and cannot change after that.
- The exact list of sounds, which depends on what free-licence files are found.
