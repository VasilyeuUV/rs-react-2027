import { Button } from '../../../common/button/Button';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import { CART_UI_TEXT } from '../cartUiConstants';
import styles from './CartOrderSummary.module.css';

interface CartOrderSummaryProps {
  readonly count: number;
  readonly totalCents: number;
  readonly onClear: () => void;
}

export function CartOrderSummary({ count, totalCents, onClear }: CartOrderSummaryProps) {
  return (
    <aside className={styles.summary}>
      <h2 className={styles.summaryTitle}>{CART_UI_TEXT.summary}</h2>
      <p className={styles.summaryRow}>
        <span>{CART_UI_TEXT.items}</span>
        <span>{count}</span>
      </p>
      <p className={styles.summaryRow}>
        <span>{CART_UI_TEXT.total}</span>
        <strong>{formatPriceCents(totalCents)}</strong>
      </p>
      <Button className={styles.clear} size="small" variant="danger" onClick={onClear}>
        {CART_UI_TEXT.clearCart}
      </Button>
    </aside>
  );
}
