import { parseUrl } from '../../types/url-type/url';

describe('parseUrl', () => {
  it('returns a normalized https URL', () => {
    expect(parseUrl('  https://example.com/image.png  ')).toBe('https://example.com/image.png');
  });

  it('accepts http URLs', () => {
    expect(parseUrl('http://example.com/image.png')).toBe('http://example.com/image.png');
  });

  it('returns null for empty or non-string values', () => {
    expect(parseUrl('')).toBeNull();
    expect(parseUrl('   ')).toBeNull();
    expect(parseUrl(null)).toBeNull();
    expect(parseUrl(123)).toBeNull();
  });

  it('returns null for invalid or unsupported URLs', () => {
    expect(parseUrl('not a url')).toBeNull();
    expect(parseUrl('/images/product.png')).toBeNull();
    expect(parseUrl('javascript:alert(1)')).toBeNull();
    expect(parseUrl('ftp://example.com/image.png')).toBeNull();
  });
});
