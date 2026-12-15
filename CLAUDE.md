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
