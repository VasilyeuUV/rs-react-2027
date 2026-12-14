import type { SavedLocation } from '../types';

export function makeSavedLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'berlin',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'success',
    weather: { tempC: 21.3, code: 3, fetchedAt: 1 },
    ...overrides,
  };
}
