import { useState } from 'react';
import type { Product } from '../../../../domain/product';
import { getProductCategoryEmoji } from './emoji/productCategoryEmoji';
import styles from './ProductImage.module.css';

interface ProductImageProps {
  readonly product: Product;
}

export function ProductImage({ product }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = product.imageUrl !== null && !hasError ? product.imageUrl : null;

  return (
    <div className={styles.media}>
      {imageUrl === null ? (
        <span className={styles.fallback} aria-hidden="true">
          {getProductCategoryEmoji(product.category)}
        </span>
      ) : (
        <img className={styles.image} src={imageUrl} alt="" onError={() => setHasError(true)} />
      )}
    </div>
  );
}
