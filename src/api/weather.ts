import { toCelsius } from '../lib/temperature';
import type { CurrentWeather, Units } from '../types';

type Conditions = { tempC: number; code: number };

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const CITY_NOT_FOUND = 'City not found';
export const NETWORK_ERROR = 'Could not fetch the weather. Please try again.';
export const UNEXPECTED_RESPONSE = 'The service returned an unexpected response.';

export class WeatherError extends Error {
  override name = 'WeatherError';
}

interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parsePlace(payload: unknown): Place | null {
  if (!isRecord(payload)) throw new WeatherError(UNEXPECTED_RESPONSE);

  const { results } = payload;
  if (results === undefined) return null;
  if (!Array.isArray(results)) throw new WeatherError(UNEXPECTED_RESPONSE);
  if (results.length === 0) return null;

  const first: unknown = results[0];
  if (!isRecord(first)) throw new WeatherError(UNEXPECTED_RESPONSE);

  const { name, latitude, longitude } = first;
  if (typeof name !== 'string' || typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new WeatherError(UNEXPECTED_RESPONSE);
  }

  return { name, latitude, longitude };
}

function parseForecast(payload: unknown): { temperature: number; code: number } {
  if (!isRecord(payload)) throw new WeatherError(UNEXPECTED_RESPONSE);

  const { current } = payload;
  if (!isRecord(current)) throw new WeatherError(UNEXPECTED_RESPONSE);

  const { temperature_2m: temperature, weather_code: code } = current;
  if (typeof temperature !== 'number' || typeof code !== 'number') {
    throw new WeatherError(UNEXPECTED_RESPONSE);
  }

  return { temperature, code };
}

async function requestForecast(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<Conditions> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!response.ok) throw new WeatherError(NETWORK_ERROR);

  const { temperature, code } = parseForecast(await response.json());
  return { tempC: units === 'metric' ? temperature : toCelsius(temperature), code };
}

export async function fetchWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const geoUrl = `${GEOCODE_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const geoResponse = await fetch(geoUrl, { signal });
  if (!geoResponse.ok) throw new WeatherError(NETWORK_ERROR);

  const place = parsePlace(await geoResponse.json());
  if (place === null) throw new WeatherError(CITY_NOT_FOUND);

  const conditions = await requestForecast(place.latitude, place.longitude, units, signal);

  return {
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    tempC: conditions.tempC,
    code: conditions.code,
  };
}

export function fetchWeatherAt(
  place: { latitude: number; longitude: number },
  units: Units,
  signal: AbortSignal,
): Promise<Conditions> {
  return requestForecast(place.latitude, place.longitude, units, signal);
}
