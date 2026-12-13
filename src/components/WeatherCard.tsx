import { fromCelsius } from '../lib/temperature';
import { describeWeather } from '../lib/weatherCodes';
import type { Units } from '../types';
import styles from './WeatherCard.module.css';

interface WeatherCardProps {
  city: string;
  units: Units;
  tempC: number;
  code: number;
}

export function WeatherCard({ city, units, tempC, code }: WeatherCardProps) {
  const value = Math.round(fromCelsius(tempC, units));
  const suffix = units === 'metric' ? '°C' : '°F';

  return (
    <section className={styles.card} aria-label="Current weather">
      <h2 className={styles.city}>{city}</h2>
      <p className={styles.temperature}>
        {value} {suffix}
      </p>
      <p className={styles.meta}>{describeWeather(code)}</p>
    </section>
  );
}
