import { test, expect } from '@playwright/test';
import { THEME, THEME_STORAGE_KEY, THEME_UI_TEXT } from '../src/ui/theme/themeConstants';
import { stubProductsApi } from './stubProductsApi';

test('toggles the theme and persists the user choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  const toggle = page.getByRole('button', { name: THEME_UI_TEXT.toggle });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await toggle.click();

  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', THEME.dark);
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY))
    .toBe(THEME.dark);

  await page.reload();

  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', THEME.dark);
});

test('uses the system theme when no choice is stored', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  const toggle = page.getByRole('button', { name: THEME_UI_TEXT.toggle });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', THEME.dark);
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY))
    .toBeNull();
});

test.beforeEach(async ({ page }) => {
  await stubProductsApi(page);
});
