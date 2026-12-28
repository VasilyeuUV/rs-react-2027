import type { ReactNode } from 'react';
import { useAppSelector } from '../../../store/hooks';
import { PRODUCTS_STATUS } from '../../../store/product-store/productsConstants';
import {
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '../../../store/product-store/productsSelectors';
import { AddToCartButton } from '../../features/cart/add-to-cart-button/AddToCartButton';
import { PRODUCTS_UI_TEXT } from '../../features/product/productsUiConstants';
import { CatalogGrid } from './catalog-grid/CatalogGrid';
import styles from './CatalogPage.module.css';

export function CatalogPage() {
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  let content: ReactNode;

  if (status === PRODUCTS_STATUS.error) {
    content = (
      <p className={styles.message} role="alert">
        {error ?? PRODUCTS_UI_TEXT.error}
      </p>
    );
  } else if (status === PRODUCTS_STATUS.ready) {
    content =
      products.length > 0 ? (
        <CatalogGrid
          products={products}
          renderAction={(product) => (
            <AddToCartButton productId={product.id} productTitle={product.title} />
          )}
        />
      ) : (
        <p className={styles.message}>{PRODUCTS_UI_TEXT.empty}</p>
      );
  } else {
    content = <output className={styles.message}>{PRODUCTS_UI_TEXT.loading}</output>;
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{PRODUCTS_UI_TEXT.title}</h1>
      {content}
    </section>
  );
}
