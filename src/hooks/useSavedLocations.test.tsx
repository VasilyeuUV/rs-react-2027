import { act, renderHook } from '@testing-library/react';
import { SAVED_LOCATIONS_KEY } from '../state/savedLocations';
import { makeSavedLocation } from '../test-utils/factories';
import { useSavedLocations } from './useSavedLocations';

beforeEach(() => {
  window.localStorage.clear();
});

function readStorage(): unknown {
  return JSON.parse(window.localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null');
}

const storedLoading = {
  id: 'berlin',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  status: 'loading',
};

describe('useSavedLocations', () => {
  it('normalizes a stored loading item to idle', () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([storedLoading]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].status).toBe('idle');
  });

  it('persists an added location', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.dispatch({ type: 'added', location: makeSavedLocation() });
    });

    expect(result.current.items).toHaveLength(1);
    expect(readStorage()).toEqual([makeSavedLocation()]);
  });

  it('persists a removal', () => {
    window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([makeSavedLocation()]));

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.dispatch({ type: 'removed', id: 'berlin' });
    });

    expect(result.current.items).toEqual([]);
    expect(readStorage()).toEqual([]);
  });
});

describe('useSavedLocations hydration', () => {
  it('restores a location that was fetching without a cache', () => {
    const first = renderHook(() => useSavedLocations());

    act(() => {
      first.result.current.dispatch({
        type: 'added',
        location: makeSavedLocation({ status: 'idle', weather: undefined }),
      });
      first.result.current.dispatch({ type: 'refetchStarted', id: 'berlin' });
    });

    expect(first.result.current.items[0].status).toBe('loading');
    first.unmount();

    const second = renderHook(() => useSavedLocations());

    expect(second.result.current.items[0].status).toBe('idle');
  });

  it('restores a location that was refetching with a cache', () => {
    const first = renderHook(() => useSavedLocations());

    act(() => {
      first.result.current.dispatch({ type: 'added', location: makeSavedLocation() });
      first.result.current.dispatch({ type: 'refetchStarted', id: 'berlin' });
    });

    expect(first.result.current.items[0].status).toBe('loading');
    first.unmount();

    const second = renderHook(() => useSavedLocations());

    expect(second.result.current.items[0].status).toBe('success');
    expect(second.result.current.items[0].weather).toEqual(makeSavedLocation().weather);
  });
});
