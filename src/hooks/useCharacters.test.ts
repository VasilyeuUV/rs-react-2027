import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCharacters } from './useCharacters';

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

function listBody(results: ReturnType<typeof characterDto>[], pages = 2) {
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

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useCharacters data', () => {
  it('moves from loading to success', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(listBody([characterDto(1, 'Rick')])));

    const { result } = renderHook(() => useCharacters(2, 'rick'));

    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    if (result.current.state.status === 'success') {
      expect(result.current.state.data.results[0]?.name).toBe('Rick');
    }
    const url = String(fetchMock.mock.calls[0]?.[0]);
    expect(url).toContain('page=2');
    expect(url).toContain('name=rick');
  });

  it('turns a list 404 into the empty state', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, 404));

    const { result } = renderHook(() => useCharacters(1, 'zzz'));

    await waitFor(() => expect(result.current.state.status).toBe('empty'));
  });

  it('treats an empty results array as empty', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(listBody([])));

    const { result } = renderHook(() => useCharacters(1, 'nothing'));

    await waitFor(() => expect(result.current.state.status).toBe('empty'));
  });
});

describe('useCharacters errors', () => {
  it('retries a retryable failure', async () => {
    const fetchMock = stubFetch();
    fetchMock
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(listBody([characterDto(1, 'Rick')])));

    const { result } = renderHook(() => useCharacters(1, ''));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    if (result.current.state.status === 'error') {
      expect(result.current.state.retryable).toBe(true);
    }
    act(() => result.current.retry());
    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows a retryable error on a network failure', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useCharacters(1, ''));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    if (result.current.state.status === 'error') {
      expect(result.current.state.retryable).toBe(true);
    }
  });

  it('shows a non-retryable error for a bad request', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({}, 400));

    const { result } = renderHook(() => useCharacters(1, ''));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    if (result.current.state.status === 'error') {
      expect(result.current.state.retryable).toBe(false);
    }
  });
});

describe('useCharacters cancellation', () => {
  it('ignores a stale response after page changes', async () => {
    const first = deferred<Response>();
    const second = deferred<Response>();
    const fetchMock = stubFetch();
    fetchMock.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

    const { result, rerender } = renderHook(({ page }) => useCharacters(page, ''), {
      initialProps: { page: 1 },
    });
    rerender({ page: 2 });
    expect(result.current.state.status).toBe('loading');
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);

    second.resolve?.(jsonResponse(listBody([characterDto(2, 'Morty')])));
    await waitFor(() => expect(result.current.state.status).toBe('success'));

    first.resolve?.(jsonResponse(listBody([characterDto(1, 'Rick')])));
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });

    if (result.current.state.status === 'success') {
      expect(result.current.state.data.results[0]?.name).toBe('Morty');
    }
  });
});
