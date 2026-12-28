import { FAKE_STORE_ERROR_MESSAGES, FAKE_STORE_PRODUCTS_URL } from './fakeStoreApiConstants';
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

describe('createFakeStoreProductRepository validation', () => {
  it('rejects a non-object product with its index', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse([null])));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      'Invalid product payload at index 0: expected an object',
    );
  });

  it('rejects an invalid product field with its index', async () => {
    const invalidProduct = { ...API_PRODUCT, price: 'x' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse([API_PRODUCT, invalidProduct])));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      'Invalid product payload at index 1',
    );
  });
});

describe('createFakeStoreProductRepository network', () => {
  it('reports no internet connection when offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      FAKE_STORE_ERROR_MESSAGES.offline,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a failed network request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      FAKE_STORE_ERROR_MESSAGES.requestFailed,
    );
  });

  it('reports rate limiting', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({}, false, 429)));

    await expect(createFakeStoreProductRepository().getAll()).rejects.toThrow(
      FAKE_STORE_ERROR_MESSAGES.rateLimited,
    );
  });
});
