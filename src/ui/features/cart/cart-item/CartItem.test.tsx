import { fireEvent, render, screen } from '@testing-library/react';
import { PRODUCTS_FIXTURE } from '../../../../data/local/products.fixture';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import type { CartLine } from '../../../../store/cart-store/cartSelectors';
import { CART_UI_TEXT } from '../cartUiConstants';
import { CartItem } from './CartItem';

const product = PRODUCTS_FIXTURE[0];

function renderItem(line: CartLine) {
  const onIncrement = vi.fn();
  const onDecrement = vi.fn();
  const onRemove = vi.fn();

  render(
    <ul>
      <CartItem
        line={line}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRemove={onRemove}
      />
    </ul>,
  );

  return { onIncrement, onDecrement, onRemove };
}

describe('CartItem', () => {
  it('renders a known product and forwards actions', () => {
    const line: CartLine = {
      item: { id: product.id, quantity: 2 },
      product,
      lineTotalCents: product.priceCents * 2,
    };
    const actions = renderItem(line);

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText(formatPriceCents(product.priceCents))).toBeInTheDocument();
    expect(screen.getByText(formatPriceCents(line.lineTotalCents))).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: `Increase quantity: ${product.title}` }));
    fireEvent.click(screen.getByRole('button', { name: `Decrease quantity: ${product.title}` }));
    fireEvent.click(screen.getByRole('button', { name: `Remove: ${product.title}` }));

    expect(actions.onIncrement).toHaveBeenCalledTimes(1);
    expect(actions.onDecrement).toHaveBeenCalledTimes(1);
    expect(actions.onRemove).toHaveBeenCalledTimes(1);
  });

  it('renders an unavailable product fallback', () => {
    renderItem({
      item: { id: 999, quantity: 1 },
      product: null,
      lineTotalCents: 0,
    });

    expect(
      screen.getByRole('heading', { name: CART_UI_TEXT.unavailableProduct }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(CART_UI_TEXT.unavailablePrice)).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: `Remove: ${CART_UI_TEXT.unavailableProduct}` }),
    ).toBeInTheDocument();
  });
});
