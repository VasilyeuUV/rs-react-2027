import { PRODUCTS_FIXTURE } from '../../data/local/products.fixture';
import type { ProductRepository } from '../../data/repository/productRepository';
import { createAppStore } from '../store';
import { selectProducts, selectProductsError, selectProductsStatus } from './productsSelectors';
import { PRODUCTS_ERROR_MESSAGES, PRODUCTS_STATUS } from './productsConstants';
import { loadProducts, productsReducer } from './productsSlice';

function createStoreWithRepository(productRepository: ProductRepository) {
  return createAppStore({ productRepository });
}

describe('productsSlice initial state', () => {
  it('starts with an empty products state', () => {
    const store = createStoreWithRepository({
      getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
    });
    const state = store.getState();

    expect(state.products).toEqual({
      items: [],
      status: PRODUCTS_STATUS.idle,
      error: null,
    });
    expect(selectProducts(state)).toEqual([]);
    expect(selectProductsStatus(state)).toBe(PRODUCTS_STATUS.idle);
    expect(selectProductsError(state)).toBeNull();
  });
});

describe('productsSlice loadProducts success', () => {
  it('loads products and updates status', async () => {
    let calls = 0;
    const store = createStoreWithRepository({
      getAll: () => {
        calls += 1;
        return Promise.resolve(PRODUCTS_FIXTURE);
      },
    });

    const loading = store.dispatch(loadProducts());
    expect(store.getState().products.status).toBe(PRODUCTS_STATUS.loading);

    await loading;

    const state = store.getState();
    expect(calls).toBe(1);
    expect(state.products.status).toBe(PRODUCTS_STATUS.ready);
    expect(state.products.error).toBeNull();
    expect(state.products.items).toEqual(PRODUCTS_FIXTURE);
    expect(selectProducts(state)).toEqual(PRODUCTS_FIXTURE);
  });
});

describe('productsSlice duplicate load protection', () => {
  it('does not reload products while loading or after they are ready', async () => {
    let calls = 0;
    const store = createStoreWithRepository({
      getAll: () => {
        calls += 1;
        return Promise.resolve(PRODUCTS_FIXTURE);
      },
    });

    const firstLoad = store.dispatch(loadProducts());
    const duplicateWhileLoading = store.dispatch(loadProducts());
    await Promise.all([firstLoad, duplicateWhileLoading]);
    expect(calls).toBe(1);

    await store.dispatch(loadProducts());
    expect(calls).toBe(1);
  });
});

describe('productsSlice loadProducts failure', () => {
  it('stores an error when loading fails', async () => {
    const errorMessage = 'Products are unavailable';
    const store = createStoreWithRepository({
      getAll: () => Promise.reject(new Error(errorMessage)),
    });

    await store.dispatch(loadProducts());

    const state = store.getState();
    expect(state.products.status).toBe(PRODUCTS_STATUS.error);
    expect(state.products.error).toBe(errorMessage);
    expect(state.products.items).toEqual([]);
    expect(selectProductsStatus(state)).toBe(PRODUCTS_STATUS.error);
    expect(selectProductsError(state)).toBe(errorMessage);
  });
});

describe('productsSlice retry after failure', () => {
  it('allows retrying after an error', async () => {
    let calls = 0;
    const store = createStoreWithRepository({
      getAll: () => {
        calls += 1;
        return calls === 1
          ? Promise.reject(new Error('Temporary failure'))
          : Promise.resolve(PRODUCTS_FIXTURE);
      },
    });

    await store.dispatch(loadProducts());
    expect(store.getState().products.status).toBe(PRODUCTS_STATUS.error);

    await store.dispatch(loadProducts());
    expect(calls).toBe(2);
    expect(store.getState().products.status).toBe(PRODUCTS_STATUS.ready);
    expect(store.getState().products.error).toBeNull();
  });
});

describe('productsSlice rejected fallback', () => {
  it('uses the fallback message when the error has no message', () => {
    const state = productsReducer(undefined, {
      type: loadProducts.rejected.type,
      error: { name: 'Error' },
    });

    expect(state.status).toBe(PRODUCTS_STATUS.error);
    expect(state.error).toBe(PRODUCTS_ERROR_MESSAGES.loadFailed);
  });
});
