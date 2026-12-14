import { act, renderHook, waitFor } from '@testing-library/react';
import { CITY_NOT_FOUND, NETWORK_ERROR, UNEXPECTED_RESPONSE } from '../api/weather';
import type { SearchRequest } from '../types';
import { useWeather } from './useWeather';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const geoOk = { results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }] };
const forecastOk = { current: { temperature_2m: 21.3, weather_code: 3 } };

const berlin: SearchRequest = { city: 'Berlin', units: 'imperial' };
const nowhere: SearchRequest = { city: 'Nowhere', units: 'metric' };

function jsonResponse(payload: unknown) {
  return { ok: true, json: () => Promise.resolve(payload) };
}

describe('useWeather', () => {
  it('stays idle without a request', () => {
    const { result } = renderHook(() => useWeather(null));

    expect(result.current.status).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the weather and stores celsius', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse(forecastOk));

    const { result } = renderHook(() => useWeather(berlin));

    await waitFor(() => expect(result.current.status).toBe('success'));

    if (result.current.status !== 'success') throw new Error('expected success');
    expect(result.current.data.name).toBe('Berlin');
    expect(result.current.data.tempC).toBeCloseTo(-5.94, 1);
  });
});

describe('useWeather lifecycle', () => {
  it('starts a new request for a new command', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse(forecastOk));

    const { result, rerender } = renderHook(
      ({ command }: { command: SearchRequest }) => useWeather(command),
      { initialProps: { command: nowhere } },
    );

    await waitFor(() => expect(result.current.status).toBe('error'));

    rerender({ command: berlin });

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('does not refetch on a re-render with the same request', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse(forecastOk));

    const { result, rerender } = renderHook(
      ({ command }: { command: SearchRequest }) => useWeather(command),
      { initialProps: { command: berlin } },
    );

    await waitFor(() => expect(result.current.status).toBe('success'));

    rerender({ command: berlin });
    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('useWeather errors', () => {
  it('reports a missing city without a second request', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    const { result } = renderHook(() => useWeather(nowhere));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toEqual({ status: 'error', message: CITY_NOT_FOUND });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports a real network failure', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useWeather(berlin));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toEqual({ status: 'error', message: NETWORK_ERROR });
  });

  it('reports an unexpected response', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse({ current: {} }));

    const { result } = renderHook(() => useWeather(berlin));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current).toEqual({ status: 'error', message: UNEXPECTED_RESPONSE });
  });
});

describe('useWeather abort', () => {
  it('does not let an aborted request overwrite the new result', async () => {
    fetchMock.mockImplementationOnce((_url, init) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          setTimeout(() => reject(new DOMException('Aborted', 'AbortError')), 0);
        });
      });
    });
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse(forecastOk));

    const { result, rerender } = renderHook(
      ({ command }: { command: SearchRequest }) => useWeather(command),
      { initialProps: { command: nowhere } },
    );

    rerender({ command: berlin });

    await waitFor(() => expect(result.current.status).toBe('success'));

    await act(async () => {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 10);
      });
    });

    expect(result.current.status).toBe('success');
  });
});
