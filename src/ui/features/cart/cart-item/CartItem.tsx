import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import type { CartLine } from '../../../../store/cart-store/cartSelectors';
import { Button } from '../../../common/button/Button';
import { QuantityControl } from '../../../common/quantity-control/QuantityControl';
import { ProductImage } from '../../product/product-image/ProductImage';
import { CART_UI_TEXT } from '../cartUiConstants';
import styles from './CartItem.module.css';

interface CartItemProps {
  readonly line: CartLine;
  readonly onIncrement: () => void;
  readonly onDecrement: () => void;
  readonly onRemove: () => void;
}

export function CartItem({ line, onIncrement, onDecrement, onRemove }: CartItemProps) {
  const { product, item, lineTotalCents } = line;
  const title = product?.title ?? CART_UI_TEXT.unavailableProduct;
  const price =
    product === null ? CART_UI_TEXT.unavailablePrice : formatPriceCents(product.priceCents);
  const total = product === null ? CART_UI_TEXT.unavailablePrice : formatPriceCents(lineTotalCents);

  return (
    <li className={styles.item}>
      <div className={styles.media}>
        {product === null ? (
          <span className={styles.placeholder} aria-hidden="true">
            ?
          </span>
        ) : (
          <ProductImage product={product} />
        )}
      </div>
      <div className={styles.info}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.price}>{price}</p>
      </div>
      <div className={styles.actions}>
        {renderCloseButton(title, onRemove)}
        <div className={styles.controls}>
          <p className={styles.total}>{total}</p>
          {renderQuantityControl(item.quantity, title, onIncrement, onDecrement)}
        </div>
      </div>
    </li>
  );
}

function renderCloseButton(title: string, onRemove: () => void) {
  return (
    <Button
      className={styles.close}
      size="small"
      variant="secondary"
      aria-label={`${CART_UI_TEXT.remove}: ${title}`}
      onClick={onRemove}
    >
      <svg
        className={styles.closeIcon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </Button>
  );
}

function renderQuantityControl(
  quantity: number,
  title: string,
  onIncrement: () => void,
  onDecrement: () => void,
) {
  return (
    <QuantityControl
      quantity={quantity}
      decreaseLabel={`${CART_UI_TEXT.decreaseQuantity}: ${title}`}
      increaseLabel={`${CART_UI_TEXT.increaseQuantity}: ${title}`}
      onIncrement={onIncrement}
      onDecrement={onDecrement}
    />
  );
}
