import type { ReactNode } from 'react';
import type { Product } from '../../../../domain/product';
import { ProductCard } from '../../../features/product/product-card/ProductCard';
import styles from './CatalogGrid.module.css';

interface CatalogGridProps {
  readonly products: readonly Product[];
  readonly renderAction?: (product: Product) => ReactNode;
}

export function CatalogGrid({ products, renderAction }: CatalogGridProps) {
  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard product={product} action={renderAction?.(product)} />
        </li>
      ))}
    </ul>
  );
}
