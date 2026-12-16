# Mindflow UI redesign: calm nature

Date: 2026-12-16. Approved in conversation.

## Context
All features are verified. The UI is plain (system font, flat cards, text-only chips), and the website is the phone layout in a narrow column. You chose: **calm nature** look, **sidebar layout** on desktop, a **bundled font**, and **gentle motion**. One Expo codebase serves app and website, so one redesign covers both. Behaviour, saved data and on-screen wording stay the same.


There is no existing design file, so the page shapes below are the design.

## Foundations
- **Colours** (`src/theme/colors.ts`, extend `Palette` with `gradientTop`, `gradientBottom`, `accentSoft`):

| token | light | dark |
|---|---|---|
| background | #F5F1E8 | #101814 |
| card | #FFFDF8 | #18231E |
| text | #24312C | #E7EFE9 |
| muted | #56655E | #9DB0A6 |
| accent | #3C7566 | #86C5AC |
| accentText | #FFFFFF | #0C1712 |
| accentSoft / track | #DFEAE2 | #213329 |
| border | #E3DCCD | #29372F |
| danger | #A93D2C | #E58A7A |
| gradientTop → gradientBottom | #E4EEE3 → #F5F1E8 | #1A2C24 → #101814 |

  A new test checks text/background pairs are at least 4.5:1 in both themes.
- **Scale** (new `src/theme/tokens.ts`): space 4/8/12/16/24/32, radius 12/20/pill, type roles (display, title, heading, body, label, caption). Screens stop using literal sizes and colours.
- **Font**: Nunito (open licence), added with `npx expo install expo-font @expo-google-fonts/nunito`, loaded with `useFonts` in `app/_layout.tsx`. One family name per weight (no `fontWeight`), system font if loading fails. Add to `CREDITS.md`.
- **Icons**: `MaterialCommunityIcons` from `@expo/vector-icons` everywhere, including tabs.
- **Gradient**: React Native's `backgroundImage` style. No new package.
- **Motion**: slight press scale and 200ms fade-in, off under reduced motion (new `src/ui/useReducedMotion.ts`, using `AccessibilityInfo`). The breathing circle still moves, because it is the exercise.

## Shared components (`src/ui/`)
- Restyle `Screen`, `Title`, `Heading`, `Body`, `Card`, `Button` (optional icon), `Choice`, `Row`, `ProgressBar` in `components.tsx`. Props stay compatible.
- New: `TextField` (replaces 4 copies of the inline input style), `IconBadge` (icon in a soft circle), `Columns` (two columns when wide, one when narrow), `PageHeader` (title and subtitle).
- New `useWideScreen.ts`: width ≥ 900.
- **Sidebar**: `app/(tabs)/_layout.tsx` sets `tabBarPosition: 'left'` and labels beside icons when wide (supported by the installed expo-router). Wide content max 960; narrow stays 640.

## Page shapes
| Page | Order (wide layout in brackets) |
|---|---|
| Practice `(tabs)/index.tsx` | greeting header → length card with large pill choices → options card with an icon per switch → full-width Start [the two cards side by side] |
| Session `session.tsx` | gradient backdrop → clock → breathing circle with two soft rings → guide step in a card → Pause / End [centred, no sidebar] |
| Done (same file) | check badge → "Well done" → minutes today → goal cards → Done |
| Sounds | header → tiles with a sound icon, selected tiles tinted and ticked → message → mixer card with sliders and Play/Stop [tiles left, mixer right; 3 tiles per row] |
| Goals | header → goal cards (kind icon, title, period pill, progress, actions) → Add a goal → Paused [2-column grid]; empty state with icon |
| Profile | header → name → appearance → session defaults → backup → credits → support → about [2 columns] |
| Goal edit | header → form card → past results → pause / delete [centred, narrow] |

