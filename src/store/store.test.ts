import { PRODUCTS_FIXTURE } from '../data/local/products.fixture';
import type { ProductRepository } from '../data/repository/productRepository';
import { PRODUCTS_STATUS } from './product-store/productsConstants';
import { createAppStore } from './store';

const productRepository: ProductRepository = {
  getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
};

describe('createAppStore', () => {
  it('creates a store with the initial state', () => {
    const store = createAppStore({ productRepository });

    expect(store.getState().products).toEqual({
      items: [],
      status: PRODUCTS_STATUS.idle,
      error: null,
    });
  });

  it('accepts a preloaded products state', () => {
    const store = createAppStore(
      { productRepository },
      {
        products: {
          items: PRODUCTS_FIXTURE,
          status: PRODUCTS_STATUS.ready,
          error: null,
        },
      },
    );

    expect(store.getState().products.items).toEqual(PRODUCTS_FIXTURE);
    expect(store.getState().products.status).toBe(PRODUCTS_STATUS.ready);
  });
});
