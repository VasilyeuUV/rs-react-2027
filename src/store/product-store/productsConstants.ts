export const PRODUCTS_SLICE_NAME = 'products';

export const PRODUCTS_STATUS = {
  idle: 'idle',
  loading: 'loading',
  ready: 'ready',
  error: 'error',
} as const;

export type ProductsStatus = (typeof PRODUCTS_STATUS)[keyof typeof PRODUCTS_STATUS];

export const PRODUCTS_ACTION_TYPES = {
  load: `${PRODUCTS_SLICE_NAME}/load`,
} as const;

export const PRODUCTS_ERROR_MESSAGES = {
  loadFailed: 'Failed to load products',
} as const;
