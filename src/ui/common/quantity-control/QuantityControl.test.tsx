import { fireEvent, render, screen } from '@testing-library/react';
import { QuantityControl } from './QuantityControl';

function renderControl(quantity: number) {
  const onIncrement = vi.fn();
  const onDecrement = vi.fn();

  render(
    <QuantityControl
      quantity={quantity}
      decreaseLabel="Decrease quantity"
      increaseLabel="Increase quantity"
      onIncrement={onIncrement}
      onDecrement={onDecrement}
    />,
  );

  return { onIncrement, onDecrement };
}

describe('QuantityControl', () => {
  it('renders the quantity and handles increment', () => {
    const { onIncrement } = renderControl(2);

    expect(screen.getByText('2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(onIncrement).toHaveBeenCalledTimes(1);
  });

  it('disables decrease at the minimum quantity', () => {
    renderControl(1);

    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
  });

  it('handles decrease above the minimum', () => {
    const { onDecrement } = renderControl(2);
    const decrease = screen.getByRole('button', { name: 'Decrease quantity' });

    expect(decrease).toBeEnabled();
    fireEvent.click(decrease);
    expect(onDecrement).toHaveBeenCalledTimes(1);
  });
});
