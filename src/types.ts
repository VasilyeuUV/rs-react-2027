export type Units = 'metric' | 'imperial';
export interface SearchRequest {
  city: string;
  units: Units;
}

export interface CurrentWeather {
  name: string;
  latitude: number;
  longitude: number;
  tempC: number;
  code: number;
}

export type SearchResult =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: CurrentWeather }
  | { status: 'error'; message: string };
