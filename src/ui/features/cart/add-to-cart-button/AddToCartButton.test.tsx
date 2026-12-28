import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createAppStore } from '../../../../store/store';
import { AddToCartButton } from './AddToCartButton';

function renderButton() {
  const store = createAppStore({
    productRepository: {
      getAll: () => Promise.resolve([]),
    },
  });

  render(
    <Provider store={store}>
      <AddToCartButton productId={1} productTitle="Backpack" />
    </Provider>,
  );

  return store;
}

describe('AddToCartButton', () => {
  it('adds an item and shows the quantity', () => {
    const store = renderButton();

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart Backpack' }));
    expect(store.getState().cart.items).toEqual([{ id: 1, quantity: 1 }]);
    expect(screen.getByRole('button', { name: 'In cart Backpack: 1' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'In cart Backpack: 1' }));
    expect(store.getState().cart.items).toEqual([{ id: 1, quantity: 2 }]);
    expect(screen.getByRole('button', { name: 'In cart Backpack: 2' })).toBeInTheDocument();
  });
});
