import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#16322F',
    textSecondary: '#61706D',
    background: '#F6F9F7',
    backgroundElement: '#EDF3F0',
    backgroundSelected: '#DFECE7',
    card: '#FFFFFF',
    border: '#DCE6E2',
    primary: '#17756E',
    primarySoft: '#DDF0EC',
    primaryForeground: '#FFFFFF',
    accent: '#D99A2B',
    accentSoft: '#F8ECCE',
    success: '#2D8A58',
    successSoft: '#DFF2E7',
    warning: '#B7791F',
    danger: '#C84C4C',
    overlay: 'rgba(13, 37, 34, 0.54)',
    tabBar: 'rgba(255, 255, 255, 0.97)',
    shadow: '#0E312C',
  },
  dark: {
    text: '#F0F7F4',
    textSecondary: '#AABCB7',
    background: '#0F1D1C',
    backgroundElement: '#192B29',
    backgroundSelected: '#24413D',
    card: '#162624',
    border: '#29403D',
    primary: '#69C8BA',
    primarySoft: '#203D39',
    primaryForeground: '#0B2623',
    accent: '#F0B955',
    accentSoft: '#48391F',
    success: '#78D19A',
    successSoft: '#1E3C2B',
    warning: '#F0C06B',
    danger: '#F07A7A',
    overlay: 'rgba(0, 0, 0, 0.58)',
    tabBar: 'rgba(18, 35, 33, 0.98)',
    shadow: '#000000',
  },
} as const;

export type ThemeName = keyof typeof Colors;
export type Theme = (typeof Colors)[ThemeName];
export type ThemeColor = keyof Theme;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  seven: 32,
  eight: 40,
  nine: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 25,
  xxl: 31,
} as const;

export const BottomTabInset = Platform.select({ ios: 84, android: 88, web: 82 }) ?? 82;
export const MaxContentWidth = 430;
