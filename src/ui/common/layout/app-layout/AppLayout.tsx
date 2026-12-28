import type { ReactNode } from 'react';
import { Footer } from '../footer/Footer';
import { Header } from '../header/Header';
import { Main } from '../main-component/Main';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}

export function AppLayout({ header, footer, children }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      {header ? <Header>{header}</Header> : null}
      <Main>{children}</Main>
      {footer ? <Footer>{footer}</Footer> : null}
    </div>
  );
}
