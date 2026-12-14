import { useCallback } from 'react';
import type { Dispatch } from 'react';
import {
  SAVED_LOCATIONS_KEY,
  parseSavedLocations,
  savedLocationsReducer,
} from '../state/savedLocations';
import type { SavedLocationsAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';
import { useLocalStorage } from './useLocalStorage';

export function useSavedLocations(): {
  items: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
} {
  const [items, setItems] = useLocalStorage<SavedLocation[]>(
    SAVED_LOCATIONS_KEY,
    [],
    parseSavedLocations,
  );

  const dispatch = useCallback<Dispatch<SavedLocationsAction>>(
    (action) => {
      setItems((current) => savedLocationsReducer(current, action));
    },
    [setItems],
  );

  return { items, dispatch };
}
