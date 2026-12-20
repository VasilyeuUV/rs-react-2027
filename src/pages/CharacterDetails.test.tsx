import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CharacterDetails } from './CharacterDetails';
import { CharactersPage } from './CharactersPage';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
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

function deferred<T>() {
  let resolve: ((value: T) => void) | undefined;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

function stubApi(detailBody: unknown, detailStatus = 200) {
  const fetchMock = stubFetch();
  fetchMock.mockImplementation((input) => {
    const url = String(input);
    if (url.includes('/character/')) {
      return Promise.resolve(jsonResponse(detailBody, detailStatus));
    }
    return Promise.resolve(jsonResponse(listBody([characterDto(1, 'List Card')], 2)));
  });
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
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
      </Routes>
      <LocationSpy />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CharacterDetails deep link', () => {
  it('shows the list and the detail for /characters/42?page=1', async () => {
    const fetchMock = stubApi(characterDto(42, 'Detail Rick'));

    renderCharacters('/characters/42?page=1');

    expect(await screen.findByRole('heading', { name: 'Detail Rick' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /close details/iu })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/character/42'))).toBe(true);
  });
});

describe('CharacterDetails open and close', () => {
  it('opens on card click without refetching the list and closes back', async () => {
    const user = userEvent.setup();
    const fetchMock = stubApi(characterDto(1, 'Detail Rick'));

    renderCharacters('/characters?page=2&search=rick');
    await user.click(await screen.findByRole('link', { name: /list card/iu }));

    expect(await screen.findByRole('heading', { name: 'Detail Rick' })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters/1?page=2&search=rick'),
    );

    await user.click(screen.getByRole('link', { name: /close details/iu }));

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2&search=rick'),
    );
    expect(screen.queryByRole('heading', { name: 'Detail Rick' })).not.toBeInTheDocument();
    const listCalls = fetchMock.mock.calls.filter(([url]) => String(url).includes('character?'));
    expect(listCalls).toHaveLength(1);
  });
});

describe('CharacterDetails loading', () => {
  it('shows a loading indicator while the detail loads', async () => {
    const pending = deferred<Response>();
    const fetchMock = stubFetch();
    fetchMock.mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/character/')) return pending.promise;
      return Promise.resolve(jsonResponse(listBody([characterDto(1, 'List Card')], 2)));
    });

    renderCharacters('/characters/42?page=1');

    const loading = await screen.findByText('Loading character...');
    expect(loading.tagName).toBe('OUTPUT');
  });
});

describe('CharacterDetails errors', () => {
  it('shows a retryable character error and retries', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    let detailCalls = 0;
    fetchMock.mockImplementation((input) => {
      const url = String(input);
      if (!url.includes('/character/')) {
        return Promise.resolve(jsonResponse(listBody([characterDto(1, 'List Card')], 2)));
      }
      detailCalls += 1;
      if (detailCalls === 1) return Promise.resolve(jsonResponse({ error: 'boom' }, 500));
      return Promise.resolve(jsonResponse(characterDto(42, 'Detail Rick')));
    });

    renderCharacters('/characters/42?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load character (HTTP 500).',
    );
    await user.click(screen.getByRole('button', { name: /try again/iu }));
    expect(await screen.findByRole('heading', { name: 'Detail Rick' })).toBeInTheDocument();
  });

  it('shows Character not found without retry for a 404', async () => {
    stubApi({ error: 'There is nothing here' }, 404);

    renderCharacters('/characters/999?page=1');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Character not found.');
    expect(screen.queryByRole('button', { name: /try again/iu })).not.toBeInTheDocument();
  });
});

describe('CharacterDetails and list navigation', () => {
  it('closes the detail when the page changes', async () => {
    const user = userEvent.setup();
    stubApi(characterDto(1, 'Detail Rick'));

    renderCharacters('/characters?page=1');
    await user.click(await screen.findByRole('link', { name: /list card/iu }));
    expect(await screen.findByRole('heading', { name: 'Detail Rick' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Next' }));

    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2'),
    );
    expect(screen.queryByRole('heading', { name: 'Detail Rick' })).not.toBeInTheDocument();
  });
});

describe('CharacterDetails page state', () => {
  it('marks the section as detail-open while a character is shown', async () => {
    const user = userEvent.setup();
    stubApi(characterDto(1, 'Detail Rick'));

    const { container } = renderCharacters('/characters?page=1');
    const pageSection = container.querySelector('.characters-page');
    if (!pageSection) throw new Error('Characters page section not found');

    expect(pageSection).not.toHaveClass('is-detail-open');

    await user.click(await screen.findByRole('link', { name: /list card/iu }));
    expect(pageSection).toHaveClass('is-detail-open');

    await user.click(screen.getByRole('link', { name: /close details/iu }));
    expect(pageSection).not.toHaveClass('is-detail-open');
  });
});
