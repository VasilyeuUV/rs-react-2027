import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCharacter } from './useCharacter';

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

function stubFetch() {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useCharacter data', () => {
  it('loads a character by id', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(characterDto(42, 'Rick')));

    const { result } = renderHook(() => useCharacter('42'));

    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    if (result.current.state.status === 'success') {
      expect(result.current.state.data.name).toBe('Rick');
    }
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/character/42');
  });
});

describe('useCharacter errors', () => {
  it('reports a missing character without retry', async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ error: 'There is nothing here' }, 404));

    const { result } = renderHook(() => useCharacter('999'));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    if (result.current.state.status === 'error') {
      expect(result.current.state.message).toBe('Character not found.');
      expect(result.current.state.retryable).toBe(false);
    }
  });

  it('retries a retryable failure', async () => {
    const fetchMock = stubFetch();
    fetchMock
      .mockResolvedValueOnce(jsonResponse({}, 503))
      .mockResolvedValueOnce(jsonResponse(characterDto(1, 'Rick')));

    const { result } = renderHook(() => useCharacter('1'));

    await waitFor(() => expect(result.current.state.status).toBe('error'));
    act(() => result.current.retry());
    expect(result.current.state.status).toBe('loading');
    await waitFor(() => expect(result.current.state.status).toBe('success'));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('useCharacter missing id', () => {
  it('reports not found without fetching', () => {
    const fetchMock = stubFetch();
    const { result } = renderHook(() => useCharacter());

    expect(result.current.state).toEqual({
      status: 'error',
      message: 'Character not found.',
      retryable: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
