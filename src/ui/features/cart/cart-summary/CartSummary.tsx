import { useState } from 'react';
import { Link } from 'react-router';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import { useAppSelector } from '../../../../store/hooks';
import { selectCartCount, selectCartTotalCents } from '../../../../store/cart-store/cartSelectors';
import { selectProductsStatus } from '../../../../store/product-store/productsSelectors';
import { PRODUCTS_STATUS } from '../../../../store/product-store/productsConstants';
import { CART_UI_TEXT } from '../cartUiConstants';
import { SITE_ASSETS } from '../../../../configs/siteAssets';
import styles from './CartSummary.module.css';

export function CartSummary() {
  const [isIconBroken, setIsIconBroken] = useState(false);
  const count = useAppSelector(selectCartCount);
  const totalCents = useAppSelector(selectCartTotalCents);
  const status = useAppSelector(selectProductsStatus);
  const total = status === PRODUCTS_STATUS.ready ? formatPriceCents(totalCents) : null;

  const accessibleLabel =
    total === null ? `${CART_UI_TEXT.cart}: ${count}` : `${CART_UI_TEXT.cart}: ${count}, ${total}`;

  return (
    <Link className={styles.link} to="/cart" aria-label={accessibleLabel}>
      {isIconBroken ? (
        <span>{CART_UI_TEXT.cart}</span>
      ) : (
        <img
          className={styles.icon}
          src={SITE_ASSETS.cartIcon}
          alt=""
          onError={() => setIsIconBroken(true)}
        />
      )}
      <span className={styles.count}>{count}</span>
      {total === null ? null : <span className={styles.total}>{total}</span>}
    </Link>
  );
}
