import { PRODUCTS_FIXTURE } from '../../data/local/products.fixture';
import { PRODUCTS_STATUS } from '../product-store/productsConstants';
import { createAppStore } from '../store';
import type { RootState } from '../store';
import type { CartItem } from '../../domain/cart';
import {
  selectCartCount,
  selectCartItems,
  selectCartLines,
  selectCartTotalCents,
  selectItemQuantity,
} from './cartSelectors';

function createState(items: readonly CartItem[]): RootState {
  const store = createAppStore(
    {
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    },
    {
      cart: { items },
      products: {
        items: PRODUCTS_FIXTURE,
        status: PRODUCTS_STATUS.ready,
        error: null,
      },
    },
  );

  return store.getState();
}

describe('cart selectors item lookup', () => {
  it('returns the cart items and item quantity', () => {
    const state = createState([
      { id: 1, quantity: 2 },
      { id: 2, quantity: 3 },
    ]);

    expect(selectCartItems(state)).toEqual([
      { id: 1, quantity: 2 },
      { id: 2, quantity: 3 },
    ]);
    expect(selectItemQuantity(state, 1)).toBe(2);
    expect(selectItemQuantity(state, 999)).toBe(0);
  });

  it('counts all quantities, including missing products', () => {
    const state = createState([
      { id: 1, quantity: 2 },
      { id: 999, quantity: 3 },
    ]);

    expect(selectCartCount(state)).toBe(5);
  });
});

describe('cart selectors totals', () => {
  it('joins cart items with products and keeps missing products', () => {
    const product = PRODUCTS_FIXTURE[0];
    const state = createState([
      { id: product.id, quantity: 2 },
      { id: 999, quantity: 3 },
    ]);
    const [known, missing] = selectCartLines(state);

    expect(known).toEqual({
      item: { id: product.id, quantity: 2 },
      product,
      lineTotalCents: product.priceCents * 2,
    });
    expect(missing).toEqual({
      item: { id: 999, quantity: 3 },
      product: null,
      lineTotalCents: 0,
    });
  });

  it('totals only products that exist in the catalogue', () => {
    const product = PRODUCTS_FIXTURE[0];
    const state = createState([
      { id: product.id, quantity: 2 },
      { id: 999, quantity: 3 },
    ]);

    expect(selectCartTotalCents(state)).toBe(product.priceCents * 2);
  });
});
