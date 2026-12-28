export const THEME = {
  light: 'light',
  dark: 'dark',
} as const;

export type Theme = (typeof THEME)[keyof typeof THEME];

export const THEME_STORAGE_KEY = 'mini-shop:theme:v1';
export const THEME_SYSTEM_QUERY = '(prefers-color-scheme: dark)';

export const THEME_UI_TEXT = {
  toggle: 'Dark theme',
} as const;
