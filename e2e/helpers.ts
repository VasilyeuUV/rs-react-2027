import { expect } from '@playwright/test';
import type { Page, Route } from '@playwright/test';
import { CHARACTER_PAGES, CHARACTERS } from './fixtures';

const CHARACTER_API = '**/api/character**';

async function fulfillJson(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

async function fulfillSearch(route: Route, name: string): Promise<void> {
  const results = CHARACTERS.filter((item) => item.name.toLowerCase().includes(name.toLowerCase()));
  if (results.length === 0) {
    await fulfillJson(route, { error: 'There is nothing here' }, 404);
    return;
  }
  await fulfillJson(route, {
    info: { count: results.length, pages: 1, next: null, prev: null },
    results,
  });
}

async function fulfillCharacter(route: Route, id: number): Promise<void> {
  const character = CHARACTERS.find((item) => item.id === id);
  if (!character) {
    await fulfillJson(route, { error: 'There is nothing here' }, 404);
    return;
  }
  await fulfillJson(route, character);
}

async function fulfillList(route: Route, page: number): Promise<void> {
  const results = CHARACTER_PAGES[page - 1];
  if (!results) {
    await fulfillJson(route, { error: 'There is nothing here' }, 404);
    return;
  }
  const next =
    page < CHARACTER_PAGES.length
      ? `https://rickandmortyapi.com/api/character?page=${page + 1}`
      : null;
  const prev = page > 1 ? `https://rickandmortyapi.com/api/character?page=${page - 1}` : null;
  await fulfillJson(route, {
    info: { count: CHARACTERS.length, pages: CHARACTER_PAGES.length, next, prev },
    results,
  });
}

async function handleCharacterRequest(route: Route): Promise<void> {
  const url = new URL(route.request().url());
  const name = url.searchParams.get('name')?.trim() ?? '';
  const id = /\/character\/(\d+)$/u.exec(url.pathname)?.[1];

  if (name !== '') {
    await fulfillSearch(route, name);
    return;
  }
  if (id !== undefined) {
    await fulfillCharacter(route, Number(id));
    return;
  }
  await fulfillList(route, Number(url.searchParams.get('page') ?? '1'));
}

export async function mockApi(page: Page): Promise<void> {
  await page.route(CHARACTER_API, handleCharacterRequest);
}

export async function openList(page: Page, query = '?page=1'): Promise<void> {
  await page.goto(`/characters${query}`);
  await expect(page.getByRole('listitem').first()).toBeVisible();
}

export async function openCharacter(page: Page, name: RegExp): Promise<void> {
  await page.getByRole('link', { name }).click();
  await expect(page.getByRole('complementary')).toBeVisible();
}

export async function closeDetails(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Close details' }).click();
  await expect(page.getByRole('complementary')).toHaveCount(0);
}

export async function searchFor(page: Page, query: string): Promise<void> {
  await page.getByRole('searchbox', { name: 'Search characters' }).fill(query);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
}
