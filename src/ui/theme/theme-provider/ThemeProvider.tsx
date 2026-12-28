import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { THEME, type Theme } from '../themeConstants';
import { ThemeContext } from '../themeContext';
import { readStoredTheme, writeStoredTheme } from '../themeStorage';
import { getSystemTheme } from '../themeSystem';

function getInitialTheme(): Theme {
  return readStoredTheme() ?? getSystemTheme();
}

interface ThemeProviderProps {
  readonly children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = theme === THEME.dark ? THEME.light : THEME.dark;
    writeStoredTheme(next);
    setTheme(next);
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
