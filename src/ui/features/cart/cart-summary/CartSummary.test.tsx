import { fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { SITE_ASSETS } from '../../../../configs/siteAssets';
import { PRODUCTS_FIXTURE } from '../../../../data/local/products.fixture';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import {
  PRODUCTS_STATUS,
  type ProductsStatus,
} from '../../../../store/product-store/productsConstants';
import { createAppStore } from '../../../../store/store';
import { CART_UI_TEXT } from '../cartUiConstants';
import { CartSummary } from './CartSummary';

const product = PRODUCTS_FIXTURE[0];
const cartItems = [{ id: product.id, quantity: 2 }];

function renderSummary(status: ProductsStatus = PRODUCTS_STATUS.ready) {
  const store = createAppStore(
    {
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    },
    {
      cart: { items: cartItems },
      products: {
        items: status === PRODUCTS_STATUS.ready ? PRODUCTS_FIXTURE : [],
        status,
        error: null,
      },
    },
  );

  render(
    <Provider store={store}>
      <MemoryRouter>
        <CartSummary />
      </MemoryRouter>
    </Provider>,
  );
}

describe('CartSummary', () => {
  it('shows the icon, count and total', () => {
    renderSummary();
    const total = formatPriceCents(product.priceCents * 2);
    const link = screen.getByRole('link', {
      name: `${CART_UI_TEXT.cart}: 2, ${total}`,
    });
    const icon = link.querySelector('img');

    expect(link).toHaveAttribute('href', '/cart');
    expect(within(link).getByText('2')).toBeInTheDocument();
    expect(within(link).getByText(total)).toBeInTheDocument();
    expect(within(link).queryByText(CART_UI_TEXT.cart)).not.toBeInTheDocument();
    expect(icon).not.toBeNull();
    if (icon === null) {
      throw new Error('Cart icon is missing');
    }
    expect(icon).toHaveAttribute('src', SITE_ASSETS.cartIcon);
  });

  it('omits the total until products are ready', () => {
    renderSummary(PRODUCTS_STATUS.loading);
    const link = screen.getByRole('link', { name: `${CART_UI_TEXT.cart}: 2` });

    expect(link).not.toHaveTextContent('$');
  });

  it('falls back to the text label when the icon fails', () => {
    renderSummary();
    const link = screen.getByRole('link', { name: /^Cart:/u });
    const icon = link.querySelector('img');

    expect(icon).not.toBeNull();
    if (icon === null) {
      throw new Error('Cart icon is missing');
    }

    fireEvent.error(icon);

    expect(link.querySelector('img')).toBeNull();
    expect(within(link).getByText(CART_UI_TEXT.cart)).toBeInTheDocument();
  });
});
