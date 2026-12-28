import { DATA_SOURCE } from '../dataSource';
import { PRODUCTS_FIXTURE } from '../local/products.fixture';
import { createProductRepository } from './createProductRepository';

describe('createProductRepository', () => {
  it('returns the local repository for the local source', async () => {
    const repository = createProductRepository(DATA_SOURCE.local);

    await expect(repository.getAll()).resolves.toBe(PRODUCTS_FIXTURE);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses fetch for the API source', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve([]),
    } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const repository = createProductRepository(DATA_SOURCE.api);

    await expect(repository.getAll()).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
