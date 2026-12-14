import type { Dispatch } from 'react';
import { useLocationRefetch } from '../hooks/useLocationRefetch';
import { formatTemperature } from '../lib/temperature';
import { describeWeather } from '../lib/weatherCodes';
import type { SavedLocationsAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';
import { IconButton } from './IconButton';
import styles from './SavedLocationItem.module.css';

interface SavedLocationItemProps {
  item: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

const refreshIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M20 11a8 8 0 1 0-2.3 6.3" />
    <path d="M20 5v6h-6" />
  </svg>
);

const removeIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M4 7h16" />
    <path d="M10 11v6M14 11v6" />
    <path d="M6 7l1 12h10l1-12" />
  </svg>
);

export function SavedLocationItem({ item, dispatch }: SavedLocationItemProps) {
  useLocationRefetch(item, dispatch);

  const weather = item.weather;
  const isLoading = item.status === 'loading';
  const refetch = () => dispatch({ type: 'refetchStarted', id: item.id });
  const remove = () => dispatch({ type: 'removed', id: item.id });

  return (
    <tr>
      <td>
        <span className={styles.name}>{item.name}</span>
        {item.error && <span className={styles.error}>{item.error}</span>}
      </td>
      <td className={styles.temperature}>
        {weather ? formatTemperature(weather.tempC, item.units) : '—'}
        {weather && isLoading && <output className={styles.updating}>Updating…</output>}
      </td>
      <td className={styles.condition}>
        {weather ? (
          describeWeather(weather.code)
        ) : isLoading ? (
          <output>Loading…</output>
        ) : item.error ? (
          '—'
        ) : (
          'No data yet'
        )}
      </td>
      <td>
        <span className={styles.srOnly}>Actions</span>
        <div className={styles.actions}>
          <IconButton label={`Refetch ${item.name}`} disabled={isLoading} onClick={refetch}>
            {refreshIcon}
          </IconButton>
          <IconButton label={`Remove ${item.name}`} onClick={remove}>
            {removeIcon}
          </IconButton>
        </div>
      </td>
    </tr>
  );
}
