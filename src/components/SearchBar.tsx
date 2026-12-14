import type { FormEvent } from 'react';
import type { Units } from '../types';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  city: string;
  units: Units;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

export function SearchBar({ city, units, onCityChange, onUnitsChange, onSubmit }: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleUnitsChange = (value: string) => {
    if (value === 'metric' || value === 'imperial') {
      onUnitsChange(value);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} autoComplete="off">
      <label className={styles.field}>
        <span className={styles.label}>City</span>
        <input
          className={styles.input}
          type="search"
          value={city}
          placeholder="Berlin"
          onChange={(event) => onCityChange(event.currentTarget.value)}
        />
      </label>

      <label className={`${styles.field} ${styles.units}`}>
        <span className={styles.label}>Units</span>
        <select
          className={styles.select}
          value={units}
          onChange={(event) => handleUnitsChange(event.currentTarget.value)}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
      </label>

      <button className={styles.button} type="submit" disabled={city.trim() === ''}>
        Search
      </button>
    </form>
  );
}
