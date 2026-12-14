import type { Dispatch } from 'react';
import { useLocationRefetch } from '../hooks/useLocationRefetch';
import type { SavedLocationsAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';
import { WeatherCard } from './WeatherCard';
import styles from './SavedLocationItem.module.css';

interface SavedLocationItemProps {
  item: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ item, dispatch }: SavedLocationItemProps) {
  useLocationRefetch(item, dispatch);

  const isLoading = item.status === 'loading';

  return (
    <li className={styles.item}>
      {item.weather ? (
        <WeatherCard
          city={item.name}
          units={item.units}
          tempC={item.weather.tempC}
          code={item.weather.code}
        />
      ) : isLoading ? (
        <output className={styles.placeholder}>Loading…</output>
      ) : (
        <p className={styles.placeholder}>{item.error ?? 'No data yet'}</p>
      )}

      {item.weather && isLoading && <output className={styles.note}>Updating…</output>}
      {item.weather && item.error && <p className={styles.error}>{item.error}</p>}

      <div className={styles.actions}>
        <button
          type="button"
          aria-label={`Refetch ${item.name}`}
          disabled={isLoading}
          onClick={() => dispatch({ type: 'refetchStarted', id: item.id })}
        >
          Refetch
        </button>
        <button
          type="button"
          aria-label={`Remove ${item.name}`}
          onClick={() => dispatch({ type: 'removed', id: item.id })}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
