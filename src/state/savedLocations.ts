import type { SavedLocation, Weather } from '../types';

export type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetchStarted'; id: string }
  | { type: 'fetchSucceeded'; id: string; weather: Weather }
  | { type: 'fetchFailed'; id: string; message: string };

export function hasPlace(
  items: SavedLocation[],
  place: { latitude: number; longitude: number },
): boolean {
  return items.some(
    (item) => item.latitude === place.latitude && item.longitude === place.longitude,
  );
}

function clearError(item: SavedLocation): SavedLocation {
  const { error, ...rest } = item;
  return error === undefined ? item : rest;
}

function updateById(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  const index = state.findIndex((item) => item.id === id);
  if (index === -1) return state;

  const current = state[index];
  const updated = update(current);
  if (updated === current) return state;

  const next = [...state];
  next[index] = updated;
  return next;
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added':
      return hasPlace(state, action.location) ? state : [...state, action.location];
    case 'removed':
      if (!state.some((item) => item.id === action.id)) return state;
      return state.filter((item) => item.id !== action.id);
    case 'refetchStarted':
      return updateById(state, action.id, (item) =>
        item.status === 'loading' ? item : { ...clearError(item), status: 'loading' },
      );
    case 'fetchSucceeded':
      return updateById(state, action.id, (item) => ({
        ...clearError(item),
        status: 'success',
        weather: action.weather,
      }));
    case 'fetchFailed':
      return updateById(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.message,
      }));
  }
}
