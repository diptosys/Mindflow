/** Spacing, corner and type scales. Screens take sizes from here, not from literals. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 12, lg: 20, pill: 999 } as const;

/** Smallest height for anything that can be pressed. */
export const TOUCH = 44;

/** How faded something pressable looks while pressed, and while it can't be pressed. */
export const PRESSED_OPACITY = 0.7;
export const DISABLED_OPACITY = 0.4;

/** Icon sizes. */
export const iconSize = { sm: 18, md: 24, lg: 40 } as const;

/** Content widths: phones and narrow windows, and desktop windows. */
export const maxWidth = { narrow: 640, wide: 960 } as const;

export const SIDEBAR_WIDTH = 208;

/** One family name per weight, so Android picks the right face without fontWeight. */
export const fonts = {
  light: 'Nunito_300Light',
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.light, fontSize: 56, lineHeight: 68 },
  title: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 38 },
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
} as const;
