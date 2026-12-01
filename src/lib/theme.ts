// Night palette: large surfaces are dark, desaturated blue (little emitted light);
// the only bright element is the warm complementary accent.
export const colors = {
  bg: '#161A2E', // gece mavisi
  surface: '#232842', // ufuk
  border: '#3A3F5C',
  accent: '#E3B873', // fener altını
  onAccent: '#2B2110',
  text: '#E9E4D8', // kâğıt
  textMuted: '#8C90A8', // sis
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40 } as const;

export const radius = { md: 12, pill: 999 } as const;

export const fonts = {
  serif: 'SourceSerif4_400Regular',
  sans: 'NunitoSans_400Regular',
  sansBold: 'NunitoSans_600SemiBold',
} as const;

export const font = {
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  button: { fontFamily: fonts.sansBold, fontSize: 17, lineHeight: 22 },
  title: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 36 },
  prose: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 28 },
} as const;

// Half-asleep thumbs: every tappable target is at least this tall.
export const minTouch = 56;
