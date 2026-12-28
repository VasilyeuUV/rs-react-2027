import { THEME, THEME_SYSTEM_QUERY, type Theme } from './themeConstants';

export function getSystemTheme(): Theme {
  if (typeof window.matchMedia !== 'function') {
    return THEME.light;
  }

  return window.matchMedia(THEME_SYSTEM_QUERY).matches ? THEME.dark : THEME.light;
}
