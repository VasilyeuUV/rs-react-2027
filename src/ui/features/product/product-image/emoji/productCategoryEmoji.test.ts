import { getProductCategoryEmoji } from './productCategoryEmoji';

describe('getProductCategoryEmoji', () => {
  it('returns an emoji for known categories', () => {
    expect(getProductCategoryEmoji('electronics')).toBe('💻');
    expect(getProductCategoryEmoji('jewelery')).toBe('💍');
    expect(getProductCategoryEmoji("men's clothing")).toBe('👔');
    expect(getProductCategoryEmoji("women's clothing")).toBe('👗');
  });

  it('returns the fallback for an unknown category', () => {
    expect(getProductCategoryEmoji('unknown')).toBe('📦');
  });
});
