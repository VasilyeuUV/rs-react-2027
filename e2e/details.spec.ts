import { expect, test } from '@playwright/test';
import { closeDetails, mockApi, openCharacter, openList } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('opens a character and closes it keeping page and search', async ({ page }) => {
  await openList(page, '?page=1&search=rick');
  await openCharacter(page, /Rick Sanchez/u);

  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick$/u);
  const details = page.getByRole('complementary');
  await expect(details.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(details.getByText('Citadel of Ricks')).toBeVisible();

  await closeDetails(page);

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByRole('link', { name: /Rick Sanchez/u })).toBeVisible();
});

test('keeps the detail and the list after reload', async ({ page }) => {
  await openList(page, '?page=1');
  await openCharacter(page, /Rick Sanchez/u);
  await expect(page).toHaveURL(/\/characters\/1\?page=1$/u);

  await page.reload();

  await expect(page).toHaveURL(/\/characters\/1\?page=1$/u);
  await expect(
    page.getByRole('complementary').getByRole('heading', { name: 'Rick Sanchez' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Morty Smith/u })).toBeVisible();
});
