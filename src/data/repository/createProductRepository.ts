import { ACTIVE_DATA_SOURCE, DATA_SOURCE, type DataSource } from '../dataSource';
import { createLocalProductRepository } from '../local/localProductRepository';
import { createFakeStoreProductRepository } from '../fake-api/fakeStoreProductRepository';
import type { ProductRepository } from './productRepository';

const productRepositoryFactories = {
  [DATA_SOURCE.local]: createLocalProductRepository,
  [DATA_SOURCE.api]: createFakeStoreProductRepository,
};

export function createProductRepository(
  source: DataSource = ACTIVE_DATA_SOURCE,
): ProductRepository {
  return productRepositoryFactories[source]();
}
