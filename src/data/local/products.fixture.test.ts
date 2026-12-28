import { PRODUCTS_FIXTURE } from './products.fixture';

describe('PRODUCTS_FIXTURE', () => {
  it('contains products with unique ids and positive prices', () => {
    expect(PRODUCTS_FIXTURE.length).toBeGreaterThan(0);

    const ids = new Set(PRODUCTS_FIXTURE.map((product) => product.id));
    expect(ids.size).toBe(PRODUCTS_FIXTURE.length);

    expect(
      PRODUCTS_FIXTURE.every((product) => Number.isInteger(product.id) && product.id > 0),
    ).toBe(true);
    expect(
      PRODUCTS_FIXTURE.every(
        (product) => Number.isInteger(product.priceCents) && product.priceCents > 0,
      ),
    ).toBe(true);
  });

  it('has four categories and no network images', () => {
    const categories = new Set(PRODUCTS_FIXTURE.map((product) => product.category));

    expect(categories.size).toBe(4);
    expect(PRODUCTS_FIXTURE.every((product) => product.title.trim().length > 0)).toBe(true);
    expect(PRODUCTS_FIXTURE.every((product) => product.imageUrl === null)).toBe(true);
  });
});
