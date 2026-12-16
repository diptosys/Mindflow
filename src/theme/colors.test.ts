import { palettes, type Palette } from './colors';

/** WCAG relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Every text colour and surface the app puts together. */
const PAIRS: [keyof Palette, keyof Palette][] = [
  ...(['background', 'card', 'accentSoft', 'gradientTop'] as const).flatMap(
    (bg): [keyof Palette, keyof Palette][] => [
      ['text', bg],
      ['muted', bg],
    ],
  ),
  ['accentText', 'accent'],
  ['accent', 'background'],
  ['accent', 'card'],
  ['accent', 'accentSoft'],
  ['danger', 'background'],
  ['danger', 'card'],
  ['danger', 'accentSoft'],
];

describe.each(['light', 'dark'] as const)('%s palette', (mode) => {
  it.each(PAIRS)('%s is readable on %s', (fg, bg) => {
    expect(contrast(palettes[mode][fg], palettes[mode][bg])).toBeGreaterThanOrEqual(4.5);
  });
});
