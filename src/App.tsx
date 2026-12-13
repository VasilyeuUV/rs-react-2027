import { useState } from 'react';
import type { SearchRequest, Units } from './types';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { WeatherZone } from './components/WeatherZone';
import { useWeather } from './hooks/useWeather';
import styles from './App.module.css';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const result = useWeather(request);
  const displayUnits = request === null ? units : request.units;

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
          onSubmit={() => setRequest({ city: city.trim(), units })}
        />

        <div className={styles.results}>
          <WeatherZone result={result} units={displayUnits} />
          <SavedLocations />
        </div>
      </main>

      <footer className={styles.footer}>
        <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>
      </footer>
    </div>
  );
}
