import type { CurrentWeather, SearchResult, Units } from '../types';
import { WeatherCard } from './WeatherCard';
import styles from './WeatherZone.module.css';

interface WeatherZoneProps {
  result: SearchResult;
  units: Units;
  isSaved: boolean;
  onSave: (data: CurrentWeather) => void;
}

export function WeatherZone({ result, units, isSaved, onSave }: WeatherZoneProps) {
  if (result.status === 'idle') {
    return <p className={styles.hint}>Enter a city and press Search.</p>;
  }

  if (result.status === 'loading') {
    return <output className={styles.hint}>Loading…</output>;
  }

  if (result.status === 'error') {
    return (
      <p className={styles.error} role="alert">
        {result.message}
      </p>
    );
  }

  return (
    <div className={styles.result}>
      <WeatherCard
        city={result.data.name}
        units={units}
        tempC={result.data.tempC}
        code={result.data.code}
      />
      <button type="button" disabled={isSaved} onClick={() => onSave(result.data)}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </div>
  );
}
