import { PRODUCTS_FIXTURE } from '../../data/local/products.fixture';
import { createAppStore } from '../store';
import { CART_STORAGE_KEY } from './cartConstants';
import { addItem } from './cartSlice';
import type { CartState } from './cartSlice';
import { persistCart, readCartState, writeCartState } from './cartStorage';

function createStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));

  return {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value);
    }),
  };
}

const cartState: CartState = {
  items: [{ id: 1, quantity: 2 }],
};

beforeEach(() => {
  localStorage.clear();
});

describe('cartStorage reading', () => {
  it('reads an empty cart when storage is empty', () => {
    const storage = createStorage();

    expect(readCartState(storage)).toEqual({ items: [] });
    expect(storage.getItem).toHaveBeenCalledWith(CART_STORAGE_KEY);
  });

  it('reads a valid cart', () => {
    const storage = createStorage({
      [CART_STORAGE_KEY]: JSON.stringify(cartState),
    });

    expect(readCartState(storage)).toEqual(cartState);
  });

  it('reads and writes browser localStorage by default', () => {
    writeCartState(cartState);

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe(JSON.stringify(cartState));
    expect(readCartState()).toEqual(cartState);
  });

  it('returns an empty cart for invalid JSON', () => {
    const storage = createStorage({ [CART_STORAGE_KEY]: '{' });

    expect(readCartState(storage)).toEqual({ items: [] });
  });
});

describe('cartStorage validation', () => {
  it('returns an empty cart for invalid payloads', () => {
    const payloads = [
      JSON.stringify({}),
      JSON.stringify({ items: [{ id: 0, quantity: 1 }] }),
      JSON.stringify({ items: [{ id: 1, quantity: 0 }] }),
      JSON.stringify({
        items: [
          { id: 1, quantity: 1 },
          { id: 1, quantity: 2 },
        ],
      }),
    ];

    for (const raw of payloads) {
      const storage = createStorage({ [CART_STORAGE_KEY]: raw });
      expect(readCartState(storage)).toEqual({ items: [] });
    }
  });

  it('does not throw when storage is unavailable', () => {
    expect(readCartState(null)).toEqual({ items: [] });

    const throwingRead = {
      getItem: () => {
        throw new Error('Storage denied');
      },
    };
    const throwingWrite = {
      setItem: () => {
        throw new Error('Quota exceeded');
      },
    };

    expect(readCartState(throwingRead)).toEqual({ items: [] });
    expect(() => writeCartState(cartState, throwingWrite)).not.toThrow();
    expect(() => writeCartState(cartState, null)).not.toThrow();
  });
});

describe('cartStorage writing', () => {
  it('writes the cart to storage', () => {
    const storage = createStorage();

    writeCartState(cartState, storage);

    expect(storage.setItem).toHaveBeenCalledWith(CART_STORAGE_KEY, JSON.stringify(cartState));
  });

  it('persists only when the cart slice changes', () => {
    const store = createAppStore({
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    });
    const storage = createStorage();

    persistCart(store, storage);
    store.dispatch({ type: 'test/noop' });
    expect(storage.setItem).not.toHaveBeenCalled();

    store.dispatch(addItem(1));
    expect(storage.setItem).toHaveBeenCalledWith(
      CART_STORAGE_KEY,
      JSON.stringify({ items: [{ id: 1, quantity: 1 }] }),
    );

    store.dispatch({ type: 'test/noop' });
    expect(storage.setItem).toHaveBeenCalledTimes(1);
  });
});

describe('cartStorage without storage', () => {
  it('does nothing when persistence storage is unavailable', () => {
    const store = createAppStore({
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    });

    const unsubscribe = persistCart(store, null);
    store.dispatch(addItem(1));

    expect(() => unsubscribe()).not.toThrow();
  });
});
