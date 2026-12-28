import { THEME } from './themeConstants';
import { getSystemTheme } from './themeSystem';

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getSystemTheme', () => {
  it('returns dark when the system prefers dark', () => {
    stubMatchMedia(true);

    expect(getSystemTheme()).toBe(THEME.dark);
  });

  it('returns light when the system prefers light', () => {
    stubMatchMedia(false);

    expect(getSystemTheme()).toBe(THEME.light);
  });

  it('returns light when matchMedia is unavailable', () => {
    vi.stubGlobal('matchMedia', null);

    expect(getSystemTheme()).toBe(THEME.light);
  });
});
