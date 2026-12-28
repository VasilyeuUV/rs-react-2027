// src/lib/formatPriceCents.ts
const PRICE_LOCALE = 'en-US';
const PRICE_CURRENCY = 'USD';
const CENTS_PER_UNIT = 100;

const priceFormatter = new Intl.NumberFormat(PRICE_LOCALE, {
  style: 'currency',
  currency: PRICE_CURRENCY,
});

export function formatPriceCents(priceCents: number): string {
  return priceFormatter.format(priceCents / CENTS_PER_UNIT);
}
