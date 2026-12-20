import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchCharacter, fetchCharacters } from './rickAndMortyApi';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function characterDto(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    image: 'https://example.test/rick.png',
    episode: ['https://example.test/episode/1'],
    ...overrides,
  };
}

function listBody(results: unknown[] = [characterDto()], pages = 1) {
  return { info: { count: results.length, pages, next: null, prev: null }, results };
}

function stubFetch() {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters request', () => {
  it('builds the URL with page and encoded search', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(listBody()));
    const signal = new AbortController().signal;

    await fetchCharacters(2, 'Rick Sanchez', signal);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character?page=2&name=Rick+Sanchez',
      { signal },
    );
  });

  it('omits an empty search and maps the response', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(listBody()));

    const response = await fetchCharacters(1, '  ');

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://rickandmortyapi.com/api/character?page=1');
    expect(response.results[0]).toEqual({
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      originName: 'Earth (C-137)',
      locationName: 'Citadel of Ricks',
      image: 'https://example.test/rick.png',
      episode: ['https://example.test/episode/1'],
    });
  });
});

describe('fetchCharacters errors', () => {
  it('throws an ApiError with the HTTP status', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, 404));

    const request = fetchCharacters(1, 'zzz');

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 404 });
  });

  it('wraps a network failure with a null status', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    const request = fetchCharacters(1, '');

    await expect(request).rejects.toMatchObject({ status: null });
    await expect(request).rejects.toThrow('Could not reach the server');
  });

  it('wraps invalid JSON and unexpected shapes', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(new Response('not json', { status: 200 }));
    await expect(fetchCharacters(1, '')).rejects.toThrow('invalid response');

    fetchMock.mockResolvedValue(jsonResponse({ info: {}, results: [{ id: 1 }] }));
    await expect(fetchCharacters(1, '')).rejects.toThrow('unexpected response');
  });

  it('rethrows an aborted request', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    const controller = new AbortController();
    const fetchMock = stubFetch();
    fetchMock.mockRejectedValue(abortError);
    controller.abort();

    await expect(fetchCharacters(1, '', controller.signal)).rejects.toBe(abortError);
  });
});

describe('fetchCharacter', () => {
  it('loads and maps one character', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(characterDto({ id: 42, name: 'Morty' })));
    const signal = new AbortController().signal;

    const character = await fetchCharacter('42', signal);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/42', {
      signal,
    });
    expect(character).toMatchObject({ id: 42, name: 'Morty', originName: 'Earth (C-137)' });
  });

  it('throws for a missing character', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, 404));

    const request = fetchCharacter('999');

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 404 });
  });

  it('rejects an unexpected character shape', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }));

    await expect(fetchCharacter('1')).rejects.toThrow('unexpected response');
  });
});
