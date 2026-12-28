import { test, expect } from '@playwright/test';
import { stubProductsApi } from './stubProductsApi';

// Smoke test — proves the Playwright setup works end-to-end against the built app.
// Replace / expand with real user-journey specs as you build the app (see docs/TASK.md, Feature 9):
// add to cart, change quantity, the cart persists across navigation and reload, toggle the theme.
test('app loads the product catalogue', async ({ page }) => {
  await stubProductsApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
});
