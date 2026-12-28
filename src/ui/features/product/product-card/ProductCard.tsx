import type { ReactNode } from 'react';
import type { Product } from '../../../../domain/product';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import { ProductImage } from '../product-image/ProductImage';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  readonly product: Product;
  readonly action?: ReactNode;
}

export function ProductCard({ product, action }: ProductCardProps) {
  return (
    <article className={styles.card}>
      <ProductImage product={product} />
      <div className={styles.body}>
        <h2 className={styles.title}>{product.title}</h2>
        <p className={styles.category}>{product.category}</p>
        <div className={styles.footer}>
          <p className={styles.price}>{formatPriceCents(product.priceCents)}</p>
          {action ? <div className={styles.actions}>{action}</div> : null}
        </div>
      </div>
    </article>
  );
}
