import type { ComponentPropsWithoutRef } from 'react';
import styles from './Header.module.css';

type HeaderProps = ComponentPropsWithoutRef<'header'>;

export function Header({ children, className, ...rest }: HeaderProps) {
  return (
    <header className={className ? `${styles.header} ${className}` : styles.header} {...rest}>
      {children}
    </header>
  );
}
