import { expect, test } from '@playwright/test';
import { mockApi, openList, searchFor } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('paginates the character list and updates the URL', async ({ page }) => {
  await openList(page, '?page=1');
  await expect(page.getByText('Page 1 of 2', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Page 2 of 2', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Summer Smith/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toHaveCount(0);
});

test('search resets the page and filters the list', async ({ page }) => {
  await openList(page, '?page=2');
  await expect(page.getByRole('link', { name: /Summer Smith/u })).toBeVisible();

  await searchFor(page, 'rick');

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
  await expect(page.getByRole('link', { name: /Morty Smith/u })).toHaveCount(0);
});
