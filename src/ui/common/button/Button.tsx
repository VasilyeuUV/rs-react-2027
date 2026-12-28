import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonSize = 'small' | 'medium' | 'large';
export type ButtonVariant = 'primary' | 'secondary' | 'danger';

const SIZE_CLASSES: Record<ButtonSize, string> = {
  small: styles.small,
  medium: styles.medium,
  large: styles.large,
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  danger: styles.danger,
};

interface ButtonProps extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'type' | 'disabled' | 'className' | 'children'
> {
  readonly size?: ButtonSize;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly isDisabled?: boolean;
  readonly type?: 'button' | 'submit' | 'reset';
  readonly className?: string;
  readonly children: ReactNode;
}

export function Button({
  size = 'medium',
  variant = 'primary',
  fullWidth = false,
  isDisabled = false,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    styles.button,
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    fullWidth ? styles.fullWidth : null,
    isDisabled ? styles.disabled : null,
    className,
  ].filter((value): value is string => Boolean(value));

  return (
    <button {...rest} type={type} className={classes.join(' ')} disabled={isDisabled}>
      {children}
    </button>
  );
}
