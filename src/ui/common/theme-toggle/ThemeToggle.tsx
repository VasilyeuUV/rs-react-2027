import type { ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../button/Button';
import { MoonIcon } from './icon/MoonIcon';
import { SunIcon } from './icon/SunIcon';
import styles from './ThemeToggle.module.css';

interface ThemeToggleProps {
  readonly isDark: boolean;
  readonly onToggle: () => void;
  readonly ariaLabel: string;
  readonly label?: ReactNode;
  readonly size?: ButtonSize;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly className?: string;
}

export function ThemeToggle({
  isDark,
  onToggle,
  ariaLabel,
  label,
  size = 'small',
  variant = 'secondary',
  fullWidth = false,
  className,
}: ThemeToggleProps) {
  return (
    <Button
      size={size}
      variant={variant}
      fullWidth={fullWidth}
      className={className}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      onClick={onToggle}
    >
      {isDark ? <MoonIcon className={styles.icon} /> : <SunIcon className={styles.icon} />}
      {label === undefined ? null : <span>{label}</span>}
    </Button>
  );
}
