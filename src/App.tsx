import { useState } from 'react';
import type { Units } from './types';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import styles from './App.module.css';

interface LastSearch {
  city: string;
  units: Units;
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [lastSearch, setLastSearch] = useState<LastSearch | null>(null);

  const handleSubmit = () => {
    setLastSearch({ city: city.trim(), units });
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>Weather Dashboard</h1>
      </header>

      <main className={styles.main}>
        <SearchBar
          city={city}
          units={units}
          onCityChange={setCity}
          onUnitsChange={setUnits}
          onSubmit={handleSubmit}
        />

        <div className={styles.results}>
          {lastSearch === null ? (
            <p className={styles.hint}>Enter a city and press Search.</p>
          ) : (
            <WeatherCard city={lastSearch.city} units={lastSearch.units} />
          )}

          <SavedLocations />
        </div>
      </main>

      <footer className={styles.footer}>
        <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>
      </footer>
    </div>
  );
}
