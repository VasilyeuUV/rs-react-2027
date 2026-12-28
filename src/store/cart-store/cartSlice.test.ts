import {
  addItem,
  cartReducer,
  clearCart,
  decrementItem,
  incrementItem,
  removeItem,
} from './cartSlice';
import type { CartState } from './cartSlice';

const emptyCart: CartState = { items: [] };

describe('cartSlice', () => {
  it('starts with an empty cart', () => {
    expect(cartReducer(undefined, { type: '@@INIT' })).toEqual(emptyCart);
  });

  it('adds a new item', () => {
    expect(cartReducer(emptyCart, addItem(1))).toEqual({
      items: [{ id: 1, quantity: 1 }],
    });
  });

  it('increments an item that is already in the cart', () => {
    const state: CartState = { items: [{ id: 1, quantity: 2 }] };

    expect(cartReducer(state, addItem(1))).toEqual({
      items: [{ id: 1, quantity: 3 }],
    });
  });

  it('increments and removes only existing items', () => {
    const state: CartState = { items: [{ id: 1, quantity: 2 }] };

    expect(cartReducer(state, incrementItem(1))).toEqual({
      items: [{ id: 1, quantity: 3 }],
    });
    expect(cartReducer(state, incrementItem(99))).toEqual(state);
    expect(cartReducer(state, removeItem(99))).toEqual(state);
    expect(cartReducer(state, removeItem(1))).toEqual(emptyCart);
  });

  it('decrements until the minimum quantity', () => {
    const state: CartState = { items: [{ id: 1, quantity: 2 }] };
    const atMinimum: CartState = { items: [{ id: 1, quantity: 1 }] };

    expect(cartReducer(state, decrementItem(1))).toEqual(atMinimum);
    expect(cartReducer(atMinimum, decrementItem(1))).toEqual(atMinimum);
    expect(cartReducer(atMinimum, decrementItem(99))).toEqual(atMinimum);
  });

  it('clears all items', () => {
    const state: CartState = {
      items: [
        { id: 1, quantity: 2 },
        { id: 2, quantity: 1 },
      ],
    };

    expect(cartReducer(state, clearCart())).toEqual(emptyCart);
  });
});
