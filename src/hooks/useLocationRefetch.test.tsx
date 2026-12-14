import { renderHook, waitFor } from '@testing-library/react';
import { NETWORK_ERROR } from '../api/weather';
import { makeSavedLocation } from '../test-utils/factories';
import { useLocationRefetch } from './useLocationRefetch';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const forecastOk = { current: { temperature_2m: 18, weather_code: 0 } };

function jsonResponse(payload: unknown) {
  return { ok: true, json: () => Promise.resolve(payload) };
}

describe('useLocationRefetch', () => {
  it('does nothing while the item is idle', () => {
    const dispatch = vi.fn();

    renderHook(() => useLocationRefetch(makeSavedLocation({ status: 'idle' }), dispatch));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('dispatches the settled weather', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(forecastOk));
    const dispatch = vi.fn();

    renderHook(() => useLocationRefetch(makeSavedLocation({ status: 'loading' }), dispatch));

    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'fetchSucceeded',
        id: 'berlin',
        weather: { tempC: 18, code: 0, fetchedAt: expect.any(Number) },
      }),
    );
  });

  it('does not refetch when the item re-renders', () => {
    fetchMock.mockImplementation(() => new Promise(() => {}));
    const dispatch = vi.fn();
    const item = makeSavedLocation({ status: 'loading' });

    const { rerender } = renderHook(
      ({ current }: { current: ReturnType<typeof makeSavedLocation> }) =>
        useLocationRefetch(current, dispatch),
      { initialProps: { current: item } },
    );

    rerender({ current: { ...item } });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('useLocationRefetch errors', () => {
  it('dispatches the failure', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({}) });
    const dispatch = vi.fn();

    renderHook(() => useLocationRefetch(makeSavedLocation({ status: 'loading' }), dispatch));

    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'fetchFailed',
        id: 'berlin',
        message: NETWORK_ERROR,
      }),
    );
  });

  it('ignores the result after unmount', async () => {
    let rejectFetch: ((error: unknown) => void) | undefined;

    fetchMock.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectFetch = reject;
        }),
    );
    const dispatch = vi.fn();

    const { unmount } = renderHook(() =>
      useLocationRefetch(makeSavedLocation({ status: 'loading' }), dispatch),
    );
    unmount();
    rejectFetch?.(new TypeError('Failed to fetch'));

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(dispatch).not.toHaveBeenCalled();
  });
});
