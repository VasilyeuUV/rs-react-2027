import type { Product } from '../../domain/product';
import { parseUrl } from '../../types/url-type/url';
import type { ProductRepository } from '../repository/productRepository';
import { FAKE_STORE_PRODUCTS_URL } from './fakeStoreApiConstants';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseProduct(value: unknown): Product {
  if (!isRecord(value)) {
    throw new Error('Invalid product payload');
  }

  const { id, title, price, category, image } = value;

  if (
    typeof id !== 'number' ||
    !Number.isInteger(id) ||
    id < 1 ||
    typeof title !== 'string' ||
    typeof price !== 'number' ||
    !Number.isFinite(price) ||
    price < 0 ||
    typeof category !== 'string'
  ) {
    throw new Error('Invalid product payload');
  }

  return {
    id,
    title,
    priceCents: Math.round(price * 100),
    category,
    imageUrl: parseUrl(image),
  };
}

export function createFakeStoreProductRepository(): ProductRepository {
  return {
    getAll: async (signal) => {
      const response = await fetch(FAKE_STORE_PRODUCTS_URL, { signal });

      if (!response.ok) {
        throw new Error(`Products request failed with status ${response.status}`);
      }

      const payload: unknown = await response.json();

      if (!Array.isArray(payload)) {
        throw new TypeError('Products response is not an array');
      }

      return payload.map((item) => parseProduct(item));
    },
  };
}
