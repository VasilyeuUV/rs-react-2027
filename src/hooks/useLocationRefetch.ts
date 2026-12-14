import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { fetchWeatherAt, NETWORK_ERROR, WeatherError } from '../api/weather';
import type { SavedLocationsAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';

export function useLocationRefetch(
  item: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
): void {
  const { id, status, units, latitude, longitude } = item;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    fetchWeatherAt({ latitude, longitude }, units, controller.signal)
      .then((conditions) => {
        if (controller.signal.aborted) return;
        dispatch({ type: 'fetchSucceeded', id, weather: { ...conditions, fetchedAt: Date.now() } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof WeatherError ? error.message : NETWORK_ERROR;
        dispatch({ type: 'fetchFailed', id, message });
      });

    return () => controller.abort();
  }, [dispatch, id, status, units, latitude, longitude]);
}
