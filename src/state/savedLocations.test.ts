import type { SavedLocation } from '../types';
import { hasPlace, parseSavedLocations, savedLocationsReducer } from './savedLocations';

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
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

function makeParis(): SavedLocation {
  return makeLocation({ id: 'paris', name: 'Paris', latitude: 48.85, longitude: 2.35 });
}

describe('savedLocationsReducer', () => {
  const paris = makeParis();

  it('appends a new location and keeps the existing ones', () => {
    const berlin = makeLocation();
    const state = [berlin];

    const next = savedLocationsReducer(state, { type: 'added', location: paris });

    expect(next).toHaveLength(2);
    expect(next[0]).toBe(berlin);
    expect(next[1]).toEqual(paris);
  });

  it('ignores a duplicate place', () => {
    const state = [makeLocation()];

    const next = savedLocationsReducer(state, {
      type: 'added',
      location: makeLocation({ id: 'berlin-2' }),
    });

    expect(next).toBe(state);
  });

  it('removes only the requested location', () => {
    const berlin = makeLocation();
    const state = [berlin, paris];

    const next = savedLocationsReducer(state, { type: 'removed', id: 'berlin' });

    expect(next).toEqual([paris]);
    expect(next[0]).toBe(paris);
  });

  it('adds to an empty list', () => {
    const next = savedLocationsReducer([], { type: 'added', location: makeParis() });

    expect(next).toHaveLength(1);
    expect(next[0]).toEqual(makeParis());
  });
});

describe('savedLocationsReducer refetch', () => {
  it('marks the item as loading and keeps cached weather', () => {
    const state = [makeLocation({ status: 'error', error: 'boom' })];

    const next = savedLocationsReducer(state, { type: 'refetchStarted', id: 'berlin' });

    expect(next[0]).toEqual(expect.objectContaining({ status: 'loading' }));
    expect(next[0].weather).toBe(state[0].weather);
    expect(next[0]).not.toHaveProperty('error');
  });

  it('does nothing when the item is already loading', () => {
    const state = [makeLocation({ status: 'loading' })];

    expect(savedLocationsReducer(state, { type: 'refetchStarted', id: 'berlin' })).toBe(state);
  });

  it('stores new weather and clears the previous error', () => {
    const state = [makeLocation({ status: 'loading', error: 'boom' })];
    const weather = { tempC: 18, code: 0, fetchedAt: 2 };

    const next = savedLocationsReducer(state, { type: 'fetchSucceeded', id: 'berlin', weather });

    expect(next[0].status).toBe('success');
    expect(next[0].weather).toEqual(weather);
    expect(next[0]).not.toHaveProperty('error');
  });

  it('stores the error and keeps the cached weather', () => {
    const state = [makeLocation({ status: 'loading' })];

    const next = savedLocationsReducer(state, {
      type: 'fetchFailed',
      id: 'berlin',
      message: 'boom',
    });

    expect(next[0]).toEqual(expect.objectContaining({ status: 'error', error: 'boom' }));
    expect(next[0].weather).toBe(state[0].weather);
  });
});

describe('savedLocationsReducer edge cases', () => {
  it('ignores actions for a missing id', () => {
    const state = [makeLocation()];

    expect(savedLocationsReducer(state, { type: 'removed', id: 'ghost' })).toBe(state);
    expect(savedLocationsReducer(state, { type: 'refetchStarted', id: 'ghost' })).toBe(state);
    expect(savedLocationsReducer(state, { type: 'fetchFailed', id: 'ghost', message: 'x' })).toBe(
      state,
    );
  });

  it('keeps the empty state for any action', () => {
    const empty: SavedLocation[] = [];

    expect(savedLocationsReducer(empty, { type: 'removed', id: 'x' })).toBe(empty);
    expect(savedLocationsReducer(empty, { type: 'refetchStarted', id: 'x' })).toBe(empty);
  });

  it('finds a place by coordinates only', () => {
    const state = [makeLocation()];

    expect(hasPlace(state, { latitude: 52.52, longitude: 13.41 })).toBe(true);
    expect(hasPlace(state, { latitude: 48.85, longitude: 2.35 })).toBe(false);
  });
});

describe('savedLocationsReducer added', () => {
  it('ignores fetch results for unknown ids', () => {
    const state = [makeLocation()];

    expect(
      savedLocationsReducer(state, {
        type: 'fetchSucceeded',
        id: 'ghost',
        weather: { tempC: 1, code: 0, fetchedAt: 2 },
      }),
    ).toBe(state);
  });

  it('does not resurrect a removed location', () => {
    const afterRemoval = savedLocationsReducer([makeLocation({ status: 'loading' })], {
      type: 'removed',
      id: 'berlin',
    });

    const next = savedLocationsReducer(afterRemoval, {
      type: 'fetchSucceeded',
      id: 'berlin',
      weather: { tempC: 1, code: 0, fetchedAt: 2 },
    });

    expect(afterRemoval).toEqual([]);
    expect(next).toBe(afterRemoval);
  });
});

describe('parseSavedLocations', () => {
  const stored = {
    id: 'berlin',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric' as const,
    weather: { tempC: 21.3, code: 3, fetchedAt: 1 },
  };

  it('restores a location with a cached weather', () => {
    expect(parseSavedLocations([stored])).toEqual([{ ...stored, status: 'success' }]);
  });

  it('keeps the location but drops a broken cache', () => {
    const broken = { ...stored, weather: {} };

    expect(parseSavedLocations([broken])).toEqual([
      {
        id: 'berlin',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
        status: 'idle',
      },
    ]);
  });

  it('ignores unknown status and error fields', () => {
    const polluted = { ...stored, status: 'error', error: 'boom' };

    expect(parseSavedLocations([polluted])).toEqual([{ ...stored, status: 'success' }]);
  });

  it('drops malformed entries and non-arrays', () => {
    expect(parseSavedLocations([{ a: 1 }, null, 'berlin'])).toEqual([]);
    expect(parseSavedLocations({ a: 1 })).toEqual([]);
  });
});

describe('parseSavedLocations validation', () => {
  const stored = {
    id: 'berlin',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    weather: { tempC: 21.3, code: 3, fetchedAt: 1 },
  };

  it('drops non-numeric coordinates', () => {
    expect(parseSavedLocations([{ ...stored, latitude: '52.52' }])).toEqual([]);
    expect(parseSavedLocations([{ ...stored, longitude: null }])).toEqual([]);
  });

  it('drops invalid identity and units fields', () => {
    expect(parseSavedLocations([{ ...stored, id: 1 }])).toEqual([]);
    expect(parseSavedLocations([{ ...stored, name: null }])).toEqual([]);
    expect(parseSavedLocations([{ ...stored, units: 'kelvin' }])).toEqual([]);
  });
});
