import { FAKE_STORE_PRODUCTS_URL } from './fakeStoreApiConstants';
import { createFakeStoreProductRepository } from './fakeStoreProductRepository';

const API_PRODUCT = {
  id: 1,
  title: 'Backpack',
  price: 109.95,
  description: 'Backpack',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/backpack.jpg',
  rating: { rate: 0, count: 0 },
};

function mockResponse(payload: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(payload),
  } as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createFakeStoreProductRepository', () => {
  it('maps API products to the domain model', async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockResponse([API_PRODUCT]));
    vi.stubGlobal('fetch', fetchMock);

    const repository = createFakeStoreProductRepository();

    await expect(repository.getAll()).resolves.toEqual([
      {
        id: 1,
        title: 'Backpack',
        priceCents: 10995,
        category: "men's clothing",
        imageUrl: 'https://fakestoreapi.com/img/backpack.jpg',
      },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(FAKE_STORE_PRODUCTS_URL, { signal: undefined });
  });

  it('rejects a failed API response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({}, false, 503)));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      'Products request failed with status 503',
    );
  });

  it('rejects malformed API data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({ items: [] })));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      'Products response is not an array',
    );
  });
});
