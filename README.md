<div align="center">

<img src="docs/readme/banner.png" alt="Mindflow: free, private mindfulness for Android" width="100%">

[![Latest release](https://img.shields.io/github/v/release/diptosys/Mindflow?label=release&color=356B5D)](https://github.com/diptosys/Mindflow/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/diptosys/Mindflow/total?color=356B5D)](https://github.com/diptosys/Mindflow/releases)
[![Stars](https://img.shields.io/github/stars/diptosys/Mindflow?style=flat&color=356B5D)](https://github.com/diptosys/Mindflow)
[![Forks](https://img.shields.io/github/forks/diptosys/Mindflow?style=flat&color=356B5D)](https://github.com/diptosys/Mindflow/forks)
[![MIT licence](https://img.shields.io/badge/licence-MIT-356B5D)](LICENSE)

**A calm, simple app for daily mindfulness. No ads, no account, no tracking.**

[![Download the APK, version 1.0.1](https://img.shields.io/badge/Download_APK-v1.0.1-356B5D?style=for-the-badge&logo=android&logoColor=white)](https://github.com/diptosys/Mindflow/releases/download/v1.0.1/mindflow-1.0.1.apk)
[![Star on GitHub](https://img.shields.io/badge/Star_on-GitHub-24312C?style=for-the-badge&logo=github&logoColor=white)](https://github.com/diptosys/Mindflow)
[![Fork the project](https://img.shields.io/badge/Fork-the_project-24312C?style=for-the-badge&logo=git&logoColor=white)](https://github.com/diptosys/Mindflow/fork)

</div>

## Screenshots

<div align="center">

<img src="docs/readme/screens-light.png" alt="The Practice, Sounds, Goals, Tracker and Profile screens in the light theme" width="100%">

<img src="docs/readme/screens-dark.png" alt="The same five screens in the dark theme" width="100%">

<sub>Taken from the web build of the app, filled with sample data. Tap an image to enlarge it.</sub>

</div>

## Features

| Tab | What you get |
|---|---|
| 🫧 **Practice** | A timer with a breathing circle, an optional written guide and bells. |
| 🌧️ **Sounds** | Mix up to 3 calming sounds, each with its own volume. They keep playing with the screen locked. |
| 🎯 **Goals** | Daily, weekly and monthly goals, filled in from your practice or ticked off by hand. |
| 🔥 **Tracker** | A calendar of the days you practised, by month, year and all years, with your current streak and your best, overall and for each year. |
| 👤 **Profile** | Your name, theme and defaults, plus a backup file you can export and import. |

## Private by design

Mindflow has no ads, no sign-in and no analytics, and it sends your data nowhere. If Android's own backup is switched on, it may include the app's data in your Google account. To move it to another phone, export a backup from **Profile** and import it there.

## Install on Android

1. On your phone, download [mindflow-1.0.1.apk](https://github.com/diptosys/Mindflow/releases/download/v1.0.1/mindflow-1.0.1.apk). Older versions and release notes are on the [releases page](https://github.com/diptosys/Mindflow/releases).
2. Open the file. If Android asks, allow your browser or file manager to install unknown apps.
3. Tap **Install**, then open Mindflow.

Each release's notes list the file's SHA-256, so you can check your download.

## Build it yourself

Built with [Expo](https://expo.dev), React Native, Expo Router and TypeScript. You need Node.js (LTS) and npm.

```bash
git clone https://github.com/diptosys/Mindflow.git
cd Mindflow
npm ci
npx expo start --web      # run it in your browser
```

For Android you need a development build, made with [EAS Build](https://docs.expo.dev/build/introduction/). In a fork, first remove `owner` and `extra.eas` from `app.json` and change `android.package`, then link your own Expo project with `npx eas-cli@latest init`.

```bash
npx eas-cli@latest build --profile development --platform android
npx expo start            # then open the app installed from that build
```

| Folder | What's in it |
|---|---|
| `app/` | Screens and navigation |
| `src/features/` | Logic for practice, sounds, goals, tracker and backup |
| `src/storage/` | The only code that reads or writes saved data |
| `src/ui/`, `src/theme/` | Shared components and colours |
| `assets/` | Icons, sounds and bells |

## Contributing

Ideas, bug reports and pull requests are welcome.

1. [Open an issue](https://github.com/diptosys/Mindflow/issues) to report a problem or suggest a change.
2. [Fork the project](https://github.com/diptosys/Mindflow/fork) and create a branch.
3. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
4. Open a pull request.

If Mindflow helps you take a quiet moment, **[give it a star](https://github.com/diptosys/Mindflow)** ⭐. It helps other people find it.

## Author

Made by **Dipto Barua** · [LinkedIn](https://www.linkedin.com/in/mohapurushh) · [Website](https://www.diptobarua.xyz/)

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Sounds: CC0 (public domain), with sources listed in [CREDITS.md](CREDITS.md).
- Font: Nunito, SIL Open Font License 1.1.
