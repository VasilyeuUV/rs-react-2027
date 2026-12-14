import { formatTemperature } from '../lib/temperature';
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
  return (
    <section className={styles.card}>
      <h2 className={styles.city}>{city}</h2>
      <p className={styles.temperature}>{formatTemperature(tempC, units)}</p>
      <p className={styles.meta}>{describeWeather(code)}</p>
    </section>
  );
}
