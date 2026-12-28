import { fireEvent, render, screen } from '@testing-library/react';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import { CART_UI_TEXT } from '../cartUiConstants';
import { CartOrderSummary } from './CartOrderSummary';

describe('CartOrderSummary', () => {
  it('renders totals and clears the cart', () => {
    const onClear = vi.fn();
    const totalCents = 32985;

    render(<CartOrderSummary count={3} totalCents={totalCents} onClear={onClear} />);

    expect(screen.getByRole('heading', { name: CART_UI_TEXT.summary })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText(formatPriceCents(totalCents))).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: CART_UI_TEXT.clearCart }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
