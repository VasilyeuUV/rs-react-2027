import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { PRODUCTS_FIXTURE } from '../../../data/local/products.fixture';
import { formatPriceCents } from '../../../lib/format-price/formatPriceCents';
import { PRODUCTS_STATUS } from '../../../store/product-store/productsConstants';
import { createAppStore } from '../../../store/store';
import type { RootState } from '../../../store/store';
import type { CartItem as CartItemModel } from '../../../domain/cart';
import { CART_UI_TEXT } from '../../features/cart/cartUiConstants';
import { CartPage } from './CartPage';

const product = PRODUCTS_FIXTURE[0];
const readyProducts: RootState['products'] = {
  items: PRODUCTS_FIXTURE,
  status: PRODUCTS_STATUS.ready,
  error: null,
};

function renderCart(
  items: readonly CartItemModel[],
  products: RootState['products'] = readyProducts,
) {
  const store = createAppStore(
    {
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    },
    {
      cart: { items },
      products,
    },
  );

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/cart']}>
        <CartPage />
      </MemoryRouter>
    </Provider>,
  );

  return store;
}

describe('CartPage states', () => {
  it('shows the empty state', () => {
    renderCart([], { items: [], status: PRODUCTS_STATUS.idle, error: null });

    expect(screen.getByRole('heading', { name: CART_UI_TEXT.title })).toBeInTheDocument();
    expect(screen.getByText(CART_UI_TEXT.empty)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: CART_UI_TEXT.continueShopping })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('shows loading while products are loading', () => {
    renderCart([{ id: product.id, quantity: 1 }], {
      items: [],
      status: PRODUCTS_STATUS.loading,
      error: null,
    });

    expect(screen.getByRole('status')).toHaveTextContent(CART_UI_TEXT.loading);
  });

  it('shows the products error', () => {
    renderCart([{ id: product.id, quantity: 1 }], {
      items: [],
      status: PRODUCTS_STATUS.error,
      error: 'Products failed',
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Products failed');
  });

  it('uses the fallback cart error', () => {
    renderCart([{ id: product.id, quantity: 1 }], {
      items: [],
      status: PRODUCTS_STATUS.error,
      error: null,
    });

    expect(screen.getByRole('alert')).toHaveTextContent(CART_UI_TEXT.error);
  });
});

describe('CartPage content', () => {
  it('shows cart items and the order summary', () => {
    renderCart([{ id: product.id, quantity: 2 }]);
    const total = formatPriceCents(product.priceCents * 2);

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: CART_UI_TEXT.summary })).toBeInTheDocument();
    expect(screen.getAllByText(total)).toHaveLength(2);
    expect(screen.getByRole('button', { name: CART_UI_TEXT.clearCart })).toBeInTheDocument();
  });

  it('renders an unavailable product line', () => {
    renderCart([{ id: 999, quantity: 1 }]);

    expect(
      screen.getByRole('heading', { name: CART_UI_TEXT.unavailableProduct }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(CART_UI_TEXT.unavailablePrice)).toHaveLength(2);
  });
});

describe('CartPage actions', () => {
  it('clears all items', () => {
    const store = renderCart([{ id: product.id, quantity: 1 }]);

    fireEvent.click(screen.getByRole('button', { name: CART_UI_TEXT.clearCart }));

    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText(CART_UI_TEXT.empty)).toBeInTheDocument();
  });

  it('changes quantity and removes an item', () => {
    const store = renderCart([{ id: product.id, quantity: 2 }]);

    fireEvent.click(screen.getByRole('button', { name: `Increase quantity: ${product.title}` }));
    expect(store.getState().cart.items[0]?.quantity).toBe(3);

    fireEvent.click(screen.getByRole('button', { name: `Decrease quantity: ${product.title}` }));
    expect(store.getState().cart.items[0]?.quantity).toBe(2);

    fireEvent.click(screen.getByRole('button', { name: `Remove: ${product.title}` }));

    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText(CART_UI_TEXT.empty)).toBeInTheDocument();
  });
});
