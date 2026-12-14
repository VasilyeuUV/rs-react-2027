import type { Units } from '../types';

export function toCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

export function fromCelsius(celsius: number, units: Units): number {
  return units === 'metric' ? celsius : (celsius * 9) / 5 + 32;
}

export function formatTemperature(celsius: number, units: Units): string {
  const value = Math.round(fromCelsius(celsius, units));
  return `${value} ${units === 'metric' ? '°C' : '°F'}`;
}
