import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            info: { count: 1, pages: 2, next: null, prev: null },
            results: [
              {
                id: 1,
                name: 'Rick Sanchez',
                status: 'Alive',
                species: 'Human',
                type: '',
                gender: 'Male',
                origin: { name: 'Earth' },
                location: { name: 'Earth' },
                image: 'https://example.test/rick.png',
                episode: [],
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    ),
  );
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('redirects / to the characters page and shows the shared layout', async () => {
    stubFetch();
    renderAt('/');
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /^characters$/iu })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
  });

  it('renders the about page with the author and course links', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /^about$/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /vlad vasilev \(vasilyeuuv\)/iu })).toHaveAttribute(
      'href',
      'https://github.com/VasilyeuUV',
    );
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('renders the 404 page for unknown routes', () => {
    renderAt('/unknown');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });

  it('renders a character detail route inside the list outlet', async () => {
    stubFetch();
    renderAt('/characters/42?page=1');
    expect(await screen.findByRole('heading', { name: /character details/iu })).toBeInTheDocument();
  });
});
