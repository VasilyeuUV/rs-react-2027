import styles from './SiteTitle.module.css';
import { SITE } from '../siteConfig';

export function SiteTitle() {
  return <span className={styles.title}>{SITE.name}</span>;
}
