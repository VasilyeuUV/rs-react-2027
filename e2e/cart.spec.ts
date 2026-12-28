// e2e/cart.spec.ts
import { test, expect } from '@playwright/test';
import { SITE } from '../src/configs/siteConfig';
import { PRODUCTS_FIXTURE } from '../src/data/local/products.fixture';
import { CART_STORAGE_KEY } from '../src/store/cart-store/cartConstants';
import { CART_UI_TEXT } from '../src/ui/features/cart/cartUiConstants';
import { stubProductsApi } from './stubProductsApi';

const product = PRODUCTS_FIXTURE[0];

test.beforeEach(async ({ page }) => {
  await stubProductsApi(page);
  await page.goto('/');
});

test('adds, changes quantity and persists the cart after reload', async ({ page }) => {
  await expect(page.getByRole('link', { name: SITE.navigation.catalog })).toHaveCount(0);

  await page.getByRole('button', { name: `Add to cart ${product.title}` }).click();
  await expect(page.getByRole('button', { name: `In cart ${product.title}: 1` })).toBeVisible();

  await page.getByRole('link', { name: /^Cart:/u }).click();
  await expect(page.getByRole('heading', { name: CART_UI_TEXT.title })).toBeVisible();
  await expect(page.getByRole('link', { name: SITE.navigation.catalog })).toBeVisible();
  await expect(page.getByRole('heading', { name: product.title })).toBeVisible();

  await page.getByRole('button', { name: `Increase quantity: ${product.title}` }).click();
  await expect(page.getByRole('link', { name: /^Cart: 2/u })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: product.title })).toBeVisible();

  const stored = await page.evaluate((key) => window.localStorage.getItem(key), CART_STORAGE_KEY);
  expect(stored).not.toBeNull();
  expect(JSON.parse(stored ?? 'null')).toEqual({
    items: [{ id: product.id, quantity: 2 }],
  });
});

test('removes one item and clears the cart', async ({ page }) => {
  await page.getByRole('button', { name: `Add to cart ${product.title}` }).click();
  await page.getByRole('link', { name: /^Cart:/u }).click();
  await page.getByRole('button', { name: `Remove: ${product.title}` }).click();
  await expect(page.getByText(CART_UI_TEXT.empty)).toBeVisible();

  await page.goto('/');
  await page.getByRole('button', { name: `Add to cart ${product.title}` }).click();
  await page.getByRole('link', { name: /^Cart:/u }).click();
  await page.getByRole('button', { name: CART_UI_TEXT.clearCart }).click();

  await expect(page.getByText(CART_UI_TEXT.empty)).toBeVisible();
  await expect(page.getByRole('link', { name: /^Cart: 0/u })).toBeVisible();
});

test('opens the cart directly', async ({ page }) => {
  await page.goto('/cart');
  await expect(page.getByRole('heading', { name: CART_UI_TEXT.title })).toBeVisible();
});
