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

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
