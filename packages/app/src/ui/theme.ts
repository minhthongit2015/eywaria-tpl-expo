/**
 * The app's colours in both colour schemes. Text on `background` and `surface` is at least 4.5:1, `border` (the
 * edge of a field or a button, which must be seen to be found) is at least 3:1 against both, and `onTint` is the
 * text colour that is at least 4.5:1 on a `tint` button in the same scheme.
 */
export const Colors = {
  light: {
    background: '#ffffff',
    surface: '#f4f6f8',
    text: '#11181c',
    muted: '#687076',
    tint: '#2f6fed',
    onTint: '#ffffff',
    border: '#8a9299',
    danger: '#b3261e',
  },
  dark: {
    background: '#151718',
    surface: '#1f2325',
    text: '#ecedee',
    muted: '#9ba1a6',
    tint: '#6ea8ff',
    onTint: '#0b1220',
    border: '#7b838a',
    danger: '#ff8a80',
  },
} as const;
