import { renderHook, waitFor } from '@testing-library/react';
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

  it('ignores the abort error instead of reporting it', () => {
    let captured: AbortSignal | undefined;

    fetchMock.mockImplementation((_url, init) => {
      captured = init?.signal;
      return new Promise((_resolve, reject) => {
        captured?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    });

    const { result, unmount } = renderHook(() => useWeather(berlin));
    unmount();

    expect(captured?.aborted).toBe(true);
    expect(result.current.status).toBe('loading');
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
