import type { ComponentPropsWithoutRef } from 'react';
import styles from './Footer.module.css';

type FooterProps = ComponentPropsWithoutRef<'footer'>;

export function Footer({ children, className, ...rest }: FooterProps) {
  return (
    <footer className={className ? `${styles.footer} ${className}` : styles.footer} {...rest}>
      {children}
    </footer>
  );
}
