export const CART_SLICE_NAME = 'cart';

export const CART_REDUCER_NAMES = {
  addItem: 'addItem',
  incrementItem: 'incrementItem',
  decrementItem: 'decrementItem',
  removeItem: 'removeItem',
  clearCart: 'clearCart',
} as const;

export const CART_MIN_QUANTITY = 1;
export const CART_QUANTITY_STEP = 1;
export const CART_STORAGE_KEY = 'mini-shop:cart:v1';
