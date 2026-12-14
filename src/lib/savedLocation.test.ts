import type { CurrentWeather } from '../types';
import { createSavedLocation } from './savedLocation';

const current: CurrentWeather = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  tempC: 21.3,
  code: 3,
};

describe('createSavedLocation', () => {
  it('builds a saved location from the current weather', () => {
    const location = createSavedLocation(current, 'metric', { id: 'berlin', fetchedAt: 1 });

    expect(location).toEqual({
      id: 'berlin',
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      units: 'metric',
      status: 'success',
      weather: { tempC: 21.3, code: 3, fetchedAt: 1 },
    });
  });

  it('generates an id and a timestamp by default', () => {
    const location = createSavedLocation(current, 'imperial');

    expect(typeof location.id).toBe('string');
    expect(location.id.length).toBeGreaterThan(0);
    expect(typeof location.weather?.fetchedAt).toBe('number');
  });
});
