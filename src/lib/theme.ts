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

// shortcut: system fonts until Source Serif 4 / Nunito Sans are bundled.
export const font = {
  caption: { fontSize: 13, lineHeight: 18 },
  body: { fontSize: 16, lineHeight: 24 },
  button: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  title: { fontSize: 28, lineHeight: 36, fontWeight: '400' },
} as const;

// Half-asleep thumbs: every tappable target is at least this tall.
export const minTouch = 56;
