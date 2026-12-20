import { expect, test } from '@playwright/test';
import { mockApi, openList } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('opens the About page from the navigation', async ({ page }) => {
  await openList(page, '?page=1');
  await page.getByRole('link', { name: 'About', exact: true }).click();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Vlad Vasilev (VasilyeuUV)', exact: true }),
  ).toHaveAttribute('href', 'https://github.com/VasilyeuUV');
  await expect(
    page.getByRole('link', { name: 'RS School React course', exact: true }),
  ).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
});

test('shows the 404 page for an unknown route and links back', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  await page.getByRole('link', { name: 'Back to characters' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
});
