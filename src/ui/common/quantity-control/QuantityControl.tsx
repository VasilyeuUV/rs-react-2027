import { Button } from '../button/Button';
import styles from './QuantityControl.module.css';

const DEFAULT_MIN_QUANTITY = 1;
const SYMBOLS = {
  decrease: '−',
  increase: '+',
} as const;

interface QuantityControlProps {
  readonly quantity: number;
  readonly min?: number;
  readonly decreaseLabel: string;
  readonly increaseLabel: string;
  readonly onIncrement: () => void;
  readonly onDecrement: () => void;
  readonly className?: string;
}

export function QuantityControl({
  quantity,
  min = DEFAULT_MIN_QUANTITY,
  decreaseLabel,
  increaseLabel,
  onIncrement,
  onDecrement,
  className,
}: QuantityControlProps) {
  const controlClassName = className ? `${styles.control} ${className}` : styles.control;

  return (
    <div className={controlClassName}>
      <Button
        size="small"
        variant="secondary"
        isDisabled={quantity <= min}
        aria-label={decreaseLabel}
        onClick={onDecrement}
      >
        {SYMBOLS.decrease}
      </Button>
      <span className={styles.value}>{quantity}</span>
      <Button size="small" variant="secondary" aria-label={increaseLabel} onClick={onIncrement}>
        {SYMBOLS.increase}
      </Button>
    </div>
  );
}
