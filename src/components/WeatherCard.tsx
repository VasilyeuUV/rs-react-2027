import type { Units } from '../types';
import styles from './WeatherCard.module.css';

interface WeatherCardProps {
  city: string;
  units: Units;
}

export function WeatherCard({ city, units }: WeatherCardProps) {
  return (
    <section className={styles.card} aria-label="Current weather">
      <h2 className={styles.city}>{city}</h2>
      <p className={styles.meta}>Searched in {units === 'metric' ? '°C' : '°F'}</p>
    </section>
  );
}
