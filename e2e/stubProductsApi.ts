import type { Page } from '@playwright/test';
import { FAKE_STORE_PRODUCTS_URL } from '../src/data/fake-api/fakeStoreApiConstants';
import { PRODUCTS_FIXTURE } from '../src/data/local/products.fixture';

const API_PRODUCTS = PRODUCTS_FIXTURE.map((product) => ({
  id: product.id,
  title: product.title,
  price: product.priceCents / 100,
  description: '',
  category: product.category,
  image: product.imageUrl,
  rating: { rate: 0, count: 0 },
}));

export async function stubProductsApi(page: Page): Promise<void> {
  await page.route(FAKE_STORE_PRODUCTS_URL, async (route) => {
    await route.fulfill({ json: API_PRODUCTS });
  });
}
