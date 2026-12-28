import { SITE } from '../../../configs/siteConfig';
import { SITE_ASSETS } from '../../../configs/siteAssets';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <div className={styles.content}>
      <a className={styles.link} href={SITE.github.url} target="_blank" rel="noopener noreferrer">
        <img className={styles.icon} src={SITE_ASSETS.githubIcon} alt="" />
        {SITE.github.label}
      </a>
      <span>
        {SITE.copyright} {SITE.year}
      </span>
      <a className={styles.link} href={SITE.task.url} target="_blank" rel="noopener noreferrer">
        <img className={styles.icon} src={SITE_ASSETS.taskIcon} alt="" />
        {SITE.task.label}
      </a>
    </div>
  );
}
