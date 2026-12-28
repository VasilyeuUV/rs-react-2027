import { formatPriceCents } from './formatPriceCents';

describe('formatPriceCents', () => {
  it('formats prices in cents', () => {
    expect(formatPriceCents(10995)).toBe('$109.95');
    expect(formatPriceCents(1234)).toBe('$12.34');
    expect(formatPriceCents(0)).toBe('$0.00');
  });
});
