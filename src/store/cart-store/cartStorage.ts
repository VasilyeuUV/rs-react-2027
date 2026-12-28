import type { CartItem } from '../../domain/cart';
import type { AppStore } from '../store';
import { CART_MIN_QUANTITY, CART_STORAGE_KEY } from './cartConstants';
import type { CartState } from './cartSlice';

type CartStorage = Pick<Storage, 'getItem' | 'setItem'>;

function getBrowserStorage(): CartStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseCartItem(value: unknown): CartItem | null {
  if (!isRecord(value)) {
    return null;
  }

  const { id, quantity } = value;

  if (
    typeof id !== 'number' ||
    !Number.isInteger(id) ||
    id < 1 ||
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity) ||
    quantity < CART_MIN_QUANTITY
  ) {
    return null;
  }

  return { id, quantity };
}

function parseCartState(value: unknown): CartState | null {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return null;
  }

  const items: CartItem[] = [];
  const ids = new Set<number>();

  for (const rawItem of value.items) {
    const item = parseCartItem(rawItem);
    if (item === null || ids.has(item.id)) {
      return null;
    }
    ids.add(item.id);
    items.push(item);
  }

  return { items };
}

function emptyCartState(): CartState {
  return { items: [] };
}

export function readCartState(
  storage: Pick<Storage, 'getItem'> | null = getBrowserStorage(),
): CartState {
  if (storage === null) {
    return emptyCartState();
  }

  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (raw === null) {
      return emptyCartState();
    }

    const parsed: unknown = JSON.parse(raw);
    return parseCartState(parsed) ?? emptyCartState();
  } catch {
    return emptyCartState();
  }
}

export function writeCartState(
  state: CartState,
  storage: Pick<Storage, 'setItem'> | null = getBrowserStorage(),
): void {
  if (storage === null) {
    return;
  }

  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify({ items: state.items }));
  } catch {
    // Storage can be unavailable or full; the app must still work.
  }
}

export function persistCart(
  store: AppStore,
  storage: Pick<Storage, 'setItem'> | null = getBrowserStorage(),
): () => void {
  if (storage === null) {
    return () => {};
  }

  let previous = store.getState().cart;

  return store.subscribe(() => {
    const current = store.getState().cart;
    if (current === previous) {
      return;
    }

    previous = current;
    writeCartState(current, storage);
  });
}
