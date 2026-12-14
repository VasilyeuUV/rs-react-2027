import {
  CITY_NOT_FOUND,
  NETWORK_ERROR,
  UNEXPECTED_RESPONSE,
  fetchWeather,
  fetchWeatherAt,
} from './weather';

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

function jsonResponse(payload: unknown) {
  return { ok: true, json: () => Promise.resolve(payload) };
}

function signal(): AbortSignal {
  return new AbortController().signal;
}

describe('fetchWeatherAt', () => {
  it('asks only for the forecast and keeps the units in the url', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(forecastOk));

    const conditions = await fetchWeatherAt(
      { latitude: 52.52, longitude: 13.41 },
      'imperial',
      signal(),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('temperature_unit=fahrenheit');
    expect(conditions.tempC).toBeCloseTo(-5.94, 1);
    expect(conditions.code).toBe(3);
  });

  it('fails on a bad status', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({}) });

    await expect(fetchWeatherAt({ latitude: 1, longitude: 2 }, 'metric', signal())).rejects.toThrow(
      NETWORK_ERROR,
    );
  });
});

describe('fetchWeather', () => {
  it('geocodes with a single result and returns coordinates', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse(forecastOk));

    const weather = await fetchWeather('Berlin', 'metric', signal());

    expect(fetchMock.mock.calls[0][0]).toContain('count=1');
    expect(fetchMock.mock.calls[0][0]).toContain('name=Berlin');
    expect(weather).toEqual({
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      tempC: 21.3,
      code: 3,
    });
  });

  it('reports a missing city', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await expect(fetchWeather('Nowhere', 'metric', signal())).rejects.toThrow(CITY_NOT_FOUND);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports a malformed geocoding response', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: [{ name: 'Berlin' }] }));

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(UNEXPECTED_RESPONSE);
  });

  it('fails on a bad forecast status', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({}) });

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(NETWORK_ERROR);
  });
});

describe('fetchWeather response guards', () => {
  it('rejects a non-object geocoding payload', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse([]));

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(UNEXPECTED_RESPONSE);
  });

  it('rejects non-array results', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: 'none' }));

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(UNEXPECTED_RESPONSE);
  });

  it('rejects a non-object first result', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: [null] }));

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(UNEXPECTED_RESPONSE);
  });

  it('rejects a broken forecast payload', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(geoOk))
      .mockResolvedValueOnce(jsonResponse({ current: 'broken' }));

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(UNEXPECTED_RESPONSE);
  });

  it('fails when the geocoding request is not ok', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({}) });

    await expect(fetchWeather('Berlin', 'metric', signal())).rejects.toThrow(NETWORK_ERROR);
  });
});
