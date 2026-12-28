import { SiteTitle } from '../site-title/SiteTitle';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  return (
    <div className={styles.content}>
      <SiteTitle />
    </div>
  );
}
