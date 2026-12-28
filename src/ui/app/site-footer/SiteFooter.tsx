import styles from './SiteFooter.module.css';
import { SITE } from '../../../configs/siteConfig';

export function SiteFooter() {
  return (
    <div className={styles.content}>
      <a className={styles.link} href={SITE.github.url} target="_blank" rel="noopener noreferrer">
        <img className={styles.icon} src={SITE.github.icon} alt="" />
        {SITE.github.label}
      </a>
      <span>
        {SITE.copyright} {SITE.year}
      </span>
      <a className={styles.link} href={SITE.task.url} target="_blank" rel="noopener noreferrer">
        <img className={styles.icon} src={SITE.task.icon} alt="" />
        {SITE.task.label}
      </a>
    </div>
  );
}
