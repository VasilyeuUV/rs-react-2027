import type { CurrentWeather, SavedLocation, Units } from '../types';

export function createSavedLocation(
  data: CurrentWeather,
  units: Units,
  meta: { id?: string; fetchedAt?: number } = {},
): SavedLocation {
  return {
    id: meta.id ?? crypto.randomUUID(),
    name: data.name,
    latitude: data.latitude,
    longitude: data.longitude,
    units,
    status: 'success',
    weather: { tempC: data.tempC, code: data.code, fetchedAt: meta.fetchedAt ?? Date.now() },
  };
}
