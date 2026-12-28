import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { selectItemQuantity } from '../../../../store/cart-store/cartSelectors';
import { addItem } from '../../../../store/cart-store/cartSlice';
import { Button } from '../../../common/button/Button';
import { CART_UI_TEXT } from '../cartUiConstants';

interface AddToCartButtonProps {
  readonly productId: number;
  readonly productTitle: string;
}

export function AddToCartButton({ productId, productTitle }: AddToCartButtonProps) {
  const dispatch = useAppDispatch();
  const quantity = useAppSelector((state) => selectItemQuantity(state, productId));

  const label = quantity > 0 ? `${CART_UI_TEXT.inCart}: ${quantity}` : CART_UI_TEXT.addToCart;
  const accessibleLabel =
    quantity > 0
      ? `${CART_UI_TEXT.inCart} ${productTitle}: ${quantity}`
      : `${CART_UI_TEXT.addToCart} ${productTitle}`;

  return (
    <Button size="small" aria-label={accessibleLabel} onClick={() => dispatch(addItem(productId))}>
      {label}
    </Button>
  );
}
