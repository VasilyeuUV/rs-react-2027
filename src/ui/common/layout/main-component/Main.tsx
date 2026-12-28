import type { ComponentPropsWithoutRef } from 'react';
import styles from './Main.module.css';

type MainProps = ComponentPropsWithoutRef<'main'>;

export function Main({ children, className, ...rest }: MainProps) {
  return (
    <main className={className ? `${styles.main} ${className}` : styles.main} {...rest}>
      {children}
    </main>
  );
}
