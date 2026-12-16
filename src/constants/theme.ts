import '@/global.css';

import { Platform } from 'react-native';

/** Couleurs de Meal&Me, reprises de l'icône « assiette-jauge ». */
export const Colors = {
  light: {
    text: '#1f2a22',
    background: '#faf8f3',
    backgroundElement: '#ffffff',
    backgroundSelected: '#e8f0e9',
    textSecondary: '#5f6b62',
    accent: '#2f5d3a',
    accentText: '#ffffff',
    danger: '#b3261e',
    dangerBackground: '#fbe9e7',
    border: '#e2dccf',
  },
  dark: {
    text: '#eef2ee',
    background: '#121512',
    backgroundElement: '#1d221e',
    backgroundSelected: '#26332a',
    textSecondary: '#a9b4ab',
    accent: '#8fc79b',
    accentText: '#0f1a12',
    danger: '#f2b8b5',
    dangerBackground: '#3b1c1a',
    border: '#2f3830',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: { sans: 'var(--font-display)', serif: 'var(--font-serif)', rounded: 'var(--font-rounded)', mono: 'var(--font-mono)' },
});

export const Spacing = { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 } as const;

export const MaxContentWidth = 700;
