import type { ProductRepository } from '../repository/productRepository';
import { PRODUCTS_FIXTURE } from './products.fixture';

export function createLocalProductRepository(): ProductRepository {
  return {
    getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
  };
}
