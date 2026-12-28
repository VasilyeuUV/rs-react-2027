import styles from './SiteTitle.module.css';
import { SITE } from '../../../configs/siteConfig';

export function SiteTitle() {
  return <span className={styles.title}>{SITE.name}</span>;
}
