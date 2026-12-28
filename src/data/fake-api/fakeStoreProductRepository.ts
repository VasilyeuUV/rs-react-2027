import type { Product } from '../../domain/product';
import { parseUrl } from '../../types/url-type/url';
import type { ProductRepository } from '../repository/productRepository';
import { FAKE_STORE_PRODUCTS_URL, FAKE_STORE_ERROR_MESSAGES } from './fakeStoreApiConstants';

function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseProduct(value: unknown, index: number): Product {
  if (!isRecord(value)) {
    throw new Error(`Invalid product payload at index ${index}: expected an object`);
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
    throw new Error(
      `Invalid product payload at index ${index}: id, title, price, or category is invalid`,
    );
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
      if (isOffline()) {
        throw new Error(FAKE_STORE_ERROR_MESSAGES.offline);
      }

      let response: Response;

      try {
        response = await fetch(FAKE_STORE_PRODUCTS_URL, { signal });
      } catch {
        if (isOffline()) {
          throw new Error(FAKE_STORE_ERROR_MESSAGES.offline);
        }

        throw new Error(FAKE_STORE_ERROR_MESSAGES.requestFailed);
      }

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(FAKE_STORE_ERROR_MESSAGES.rateLimited);
        }

        throw new Error(`Products request failed with status ${response.status}`);
      }

      const payload: unknown = await response.json();

      if (!Array.isArray(payload)) {
        throw new TypeError('Products response is not an array');
      }

      return payload.map((item, index) => parseProduct(item, index));
    },
  };
}
