import { DATA_SOURCE } from '../dataSource';
import { PRODUCTS_FIXTURE } from '../local/products.fixture';
import { createProductRepository } from './createProductRepository';

describe('createProductRepository', () => {
  it('returns the local repository for the local source', async () => {
    const repository = createProductRepository(DATA_SOURCE.local);

    await expect(repository.getAll()).resolves.toBe(PRODUCTS_FIXTURE);
  });
});
