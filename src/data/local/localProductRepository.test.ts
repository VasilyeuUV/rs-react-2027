import { createLocalProductRepository } from './localProductRepository';
import { PRODUCTS_FIXTURE } from './products.fixture';

describe('createLocalProductRepository', () => {
  it('returns the local products fixture', async () => {
    const repository = createLocalProductRepository();

    await expect(repository.getAll()).resolves.toBe(PRODUCTS_FIXTURE);
  });
});
