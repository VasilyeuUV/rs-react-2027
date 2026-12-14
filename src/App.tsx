import { useState } from 'react';
import type { CurrentWeather, SearchRequest, Units } from './types';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { WeatherZone } from './components/WeatherZone';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeather } from './hooks/useWeather';
import { createSavedLocation } from './lib/savedLocation';
import { hasPlace } from './state/savedLocations';
import styles from './App.module.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const { items: saved, dispatch } = useSavedLocations();
  const result = useWeather(request);
  const activeUnits = request === null ? units : request.units;
  const isSaved = result.status === 'success' && hasPlace(saved, result.data);

  const handleSave = (data: CurrentWeather) => {
    dispatch({ type: 'added', location: createSavedLocation(data, activeUnits) });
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
          onSubmit={() => setRequest({ city: city.trim(), units })}
        />

        <div className={styles.results}>
          <WeatherZone result={result} units={activeUnits} isSaved={isSaved} onSave={handleSave} />
          <ErrorBoundary>
            <SavedLocations items={saved} dispatch={dispatch} />
            <div className={styles.demoRow}>
              <ErrorTrigger label="Break the list" />
            </div>
          </ErrorBoundary>
        </div>
      </main>

      <footer className={styles.footer}>
        <a className={styles.link} href="https://open-meteo.com/">
          Weather data by Open-Meteo.com
        </a>
        <ErrorTrigger label="Simulate an error" />
      </footer>
    </div>
  );
}
