import type { ReactNode } from 'react';
import type { ButtonSize, ButtonVariant } from '../../common/button/Button';
import { THEME, THEME_UI_TEXT } from '../themeConstants';
import { useTheme } from '../useTheme';
import { ThemeToggle } from '../../common/theme-toggle/ThemeToggle';

interface ThemeToggleConnectedProps {
  readonly label?: ReactNode;
  readonly size?: ButtonSize;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly className?: string;
}

export function ThemeToggleConnected({ ...props }: ThemeToggleConnectedProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <ThemeToggle
      isDark={theme === THEME.dark}
      onToggle={toggleTheme}
      ariaLabel={THEME_UI_TEXT.toggle}
      {...props}
    />
  );
}
