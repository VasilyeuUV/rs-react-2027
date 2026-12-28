import type { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectCartCount,
  selectCartLines,
  selectCartTotalCents,
} from '../../../store/cart-store/cartSelectors';
import {
  clearCart,
  decrementItem,
  incrementItem,
  removeItem,
} from '../../../store/cart-store/cartSlice';
import { CART_UI_TEXT } from '../../features/cart/cartUiConstants';
import { CartEmptyState } from '../../features/cart/cart-empty-state/CartEmptyState';
import { CartItem } from '../../features/cart/cart-item/CartItem';
import { CartOrderSummary } from '../../features/cart/cart-order-summary/CartOrderSummary';
import {
  selectProductsError,
  selectProductsStatus,
} from '../../../store/product-store/productsSelectors';
import { PRODUCTS_STATUS } from '../../../store/product-store/productsConstants';
import styles from './CartPage.module.css';

export function CartPage() {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const count = useAppSelector(selectCartCount);
  const totalCents = useAppSelector(selectCartTotalCents);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const handleClear = () => dispatch(clearCart());

  let content: ReactNode;

  if (lines.length === 0) {
    content = <CartEmptyState />;
  } else if (status === PRODUCTS_STATUS.error) {
    content = (
      <p className={styles.message} role="alert">
        {error ?? CART_UI_TEXT.error}
      </p>
    );
  } else if (status === PRODUCTS_STATUS.ready) {
    content = (
      <div className={styles.content}>
        <ul className={styles.list}>
          {lines.map((line) => (
            <CartItem
              key={line.item.id}
              line={line}
              onIncrement={() => dispatch(incrementItem(line.item.id))}
              onDecrement={() => dispatch(decrementItem(line.item.id))}
              onRemove={() => dispatch(removeItem(line.item.id))}
            />
          ))}
        </ul>
        <CartOrderSummary count={count} totalCents={totalCents} onClear={handleClear} />
      </div>
    );
  } else {
    content = <output className={styles.message}>{CART_UI_TEXT.loading}</output>;
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{CART_UI_TEXT.title}</h1>
      {content}
    </section>
  );
}
