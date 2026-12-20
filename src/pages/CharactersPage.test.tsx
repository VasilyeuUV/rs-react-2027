import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CharactersPage } from './CharactersPage';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function respondWith(body: unknown, status = 200) {
  return () => Promise.resolve(jsonResponse(body, status));
}

function characterDto(id: number, name: string) {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth' },
    location: { name: 'Earth' },
    image: 'https://example.test/image.png',
    episode: [],
  };
}

function listBody(results: unknown[], pages = 2) {
  return { info: { count: results.length, pages, next: null, prev: null }, results };
}

function stubFetch() {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function LocationSpy() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function renderCharacters(entry: string) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/characters" element={<CharactersPage />}>
          <Route path=":id" element={<p>Detail outlet</p>} />
        </Route>
      </Routes>
      <Link to="/characters?page=1">Home link</Link>
      <LocationSpy />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CharactersPage loading', () => {
  it('shows loading and then the list, links and pagination', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick Sanchez')], 3)));

    renderCharacters('/characters?page=1&search=rick');

    expect(screen.getByRole('status')).toHaveTextContent('Loading characters...');
    await screen.findByRole('link', { name: /rick sanchez/iu });

    expect(screen.getByRole('link', { name: /rick sanchez/iu })).toHaveAttribute(
      'href',
      '/characters/1?page=1&search=rick',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/characters?page=2&search=rick',
    );
    expect(screen.getByText('Page 1 of 3')).toHaveAttribute('aria-current', 'page');
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=rick');
  });
});

describe('CharactersPage URL normalization', () => {
  it('adds page=1 when the URL has no page', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters');

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1'),
    );
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('page=1');
  });

  it('normalises an invalid page and trims the search', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters?page=abc&search=%20rick%20');

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick'),
    );
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=rick');
  });

  it('removes an empty search parameter', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters?page=1&search=');

    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toBe('/characters?page=1'),
    );
  });
});

describe('CharactersPage search', () => {
  it('submits search with page=1 and requests the new search', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Morty')], 2)));

    renderCharacters('/characters?page=2&search=rick');
    await screen.findByRole('link', { name: /morty/iu });

    const input = screen.getByRole('searchbox', { name: /search characters/iu });
    await user.clear(input);
    await user.type(input, 'morty');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=morty'),
    );
    expect(fetchMock.mock.calls.some((call) => String(call[0]).includes('page=1&name=morty'))).toBe(
      true,
    );
  });

  it('keeps the field in sync with external URL changes', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters?page=1&search=rick');
    await screen.findByRole('link', { name: /rick/iu });
    expect(screen.getByRole('searchbox', { name: /search characters/iu })).toHaveValue('rick');

    await user.click(screen.getByRole('link', { name: 'Home link' }));

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1'),
    );
    await waitFor(() =>
      expect(screen.getByRole('searchbox', { name: /search characters/iu })).toHaveValue(''),
    );
  });
});

describe('CharactersPage pagination', () => {
  it('navigates to the next page with a link', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 3)));

    renderCharacters('/characters?page=1');
    await user.click(await screen.findByRole('link', { name: 'Next' }));

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2'),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('page=2');
    expect(await screen.findByRole('link', { name: 'Previous' })).toBeInTheDocument();
  });

  it('clamps a page beyond the last page', async () => {
    const fetchMock = stubFetch();
    fetchMock
      .mockResolvedValueOnce(jsonResponse(listBody([characterDto(1, 'Rick')], 2)))
      .mockResolvedValueOnce(jsonResponse(listBody([characterDto(2, 'Morty')], 2)));

    renderCharacters('/characters?page=7');

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2'),
    );
    expect(await screen.findByRole('link', { name: /morty/iu })).toBeInTheDocument();
  });
});

describe('CharactersPage empty states', () => {
  it('shows no results for a search without matches', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith({ error: 'There is nothing here' }, 404));

    renderCharacters('/characters?page=1&search=zzz');

    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /pagination/iu })).not.toBeInTheDocument();
  });

  it('resets an out-of-range page to 1 on an empty result', async () => {
    const fetchMock = stubFetch();
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: 'There is nothing here' }, 404))
      .mockResolvedValueOnce(jsonResponse(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters?page=5');

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1'),
    );
    expect(await screen.findByRole('link', { name: /rick/iu })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('CharactersPage errors', () => {
  it('shows a retryable error and retries', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: 'boom' }, 500))
      .mockResolvedValueOnce(jsonResponse(listBody([characterDto(1, 'Rick')], 1)));

    renderCharacters('/characters?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load characters (HTTP 500).',
    );
    await user.click(screen.getByRole('button', { name: /try again/iu }));
    expect(await screen.findByRole('link', { name: /rick/iu })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('hides retry for a non-retryable error', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith({ error: 'bad request' }, 400));

    renderCharacters('/characters?page=1');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /try again/iu })).not.toBeInTheDocument();
  });
});

describe('CharactersPage nested outlet', () => {
  it('opens a character in the child route', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(respondWith(listBody([characterDto(1, 'Rick')], 2)));

    renderCharacters('/characters?page=1&search=rick');
    await user.click(await screen.findByRole('link', { name: /rick/iu }));

    expect(await screen.findByText('Detail outlet')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/characters/1?page=1&search=rick');
  });
});
