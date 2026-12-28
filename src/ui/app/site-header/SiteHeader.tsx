import { Link, useLocation } from 'react-router';
import { SITE } from '../../../configs/siteConfig';
import { CartSummary } from '../../features/cart/cart-summary/CartSummary';
import { SiteTitle } from '../site-title/SiteTitle';
import { ThemeToggleConnected } from '../../theme/theme-toggle-connected/ThemeToggleConnected';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  const { pathname } = useLocation();
  const showCatalogLink = pathname !== '/';

  return (
    <div className={styles.content}>
      <SiteTitle />
      <nav className={styles.nav} aria-label={SITE.navigation.label}>
        {showCatalogLink ? (
          <Link className={styles.navLink} to="/">
            {SITE.navigation.catalog}
          </Link>
        ) : null}
        <CartSummary />
        <ThemeToggleConnected />
      </nav>
    </div>
  );
}
