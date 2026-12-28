import { ACTIVE_DATA_SOURCE, DATA_SOURCE, type DataSource } from '../dataSource';
import { createLocalProductRepository } from '../local/localProductRepository';
import type { ProductRepository } from './productRepository';

const productRepositoryFactories = {
  [DATA_SOURCE.local]: createLocalProductRepository,
  [DATA_SOURCE.api]: createLocalProductRepository,
};

export function createProductRepository(
  source: DataSource = ACTIVE_DATA_SOURCE,
): ProductRepository {
  return productRepositoryFactories[source]();
}
