# Mindflow - Meditation App

A simple, free app for daily mindfulness practice, for Android and the web.

- **Practice:** a timer with a breathing circle, an optional written guide and bells.
- **Sounds:** mix up to 3 calming sounds, each with its own volume. They keep playing with the screen locked on Android.
- **Goals:** daily, weekly and monthly goals, filled in from your practice or ticked off by hand.
- **Tracker:** a calendar of the days you practised, with your current and best streak, by month, year and all years.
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
