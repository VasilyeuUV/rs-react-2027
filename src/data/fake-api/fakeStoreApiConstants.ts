export const FAKE_STORE_PRODUCTS_URL = 'https://fakestoreapi.com/products';

export const FAKE_STORE_ERROR_MESSAGES = {
  offline: 'No internet connection. Check your connection and try again.',
  requestFailed: 'Could not load products. Please try again later.',
  rateLimited: 'Too many requests. Please try again later.',
} as const;
