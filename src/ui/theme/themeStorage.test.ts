import { THEME, THEME_STORAGE_KEY } from './themeConstants';
import { readStoredTheme, writeStoredTheme } from './themeStorage';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('themeStorage reading', () => {
  it('returns null when nothing is stored', () => {
    expect(readStoredTheme()).toBeNull();
  });

  it('returns the stored theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, THEME.dark);

    expect(readStoredTheme()).toBe(THEME.dark);
  });

  it('returns null for an invalid value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    expect(readStoredTheme()).toBeNull();
  });

  it('returns null when storage access throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage denied');
    });

    expect(readStoredTheme()).toBeNull();
  });
});

describe('themeStorage writing', () => {
  it('writes the theme', () => {
    writeStoredTheme(THEME.light);

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(THEME.light);
  });

  it('does not throw when storage access throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });

    expect(() => writeStoredTheme(THEME.dark)).not.toThrow();
  });
});
