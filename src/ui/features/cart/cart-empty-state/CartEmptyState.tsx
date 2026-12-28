import { Link } from 'react-router';
import { CART_UI_TEXT } from '../cartUiConstants';
import styles from './CartEmptyState.module.css';

export function CartEmptyState() {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyText}>{CART_UI_TEXT.empty}</p>
      <Link className={styles.link} to="/">
        {CART_UI_TEXT.continueShopping}
      </Link>
    </div>
  );
}
