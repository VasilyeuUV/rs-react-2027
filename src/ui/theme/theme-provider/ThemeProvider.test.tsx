import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { THEME, THEME_STORAGE_KEY, THEME_UI_TEXT } from '../themeConstants';
import { ThemeToggleConnected } from '../theme-toggle-connected/ThemeToggleConnected';
import { useTheme } from '../useTheme';
import { ThemeProvider } from './ThemeProvider';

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
  delete document.documentElement.dataset.theme;
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ThemeProvider initial theme', () => {
  it('uses the system theme when nothing is stored', () => {
    stubMatchMedia(true);

    render(
      <ThemeProvider>
        <ThemeToggleConnected />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: THEME_UI_TEXT.toggle });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-theme', THEME.dark);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('prefers the stored theme over the system theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, THEME.light);
    stubMatchMedia(true);

    render(
      <ThemeProvider>
        <ThemeToggleConnected />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: THEME_UI_TEXT.toggle });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement).toHaveAttribute('data-theme', THEME.light);
  });
});

describe('ThemeProvider toggle', () => {
  it('toggles the theme and stores the user choice', () => {
    stubMatchMedia(false);

    render(
      <ThemeProvider>
        <ThemeToggleConnected />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: THEME_UI_TEXT.toggle });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-theme', THEME.dark);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(THEME.dark);
  });
});

describe('useTheme outside provider', () => {
  it('throws a useful error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used within ThemeProvider',
    );
  });
});
