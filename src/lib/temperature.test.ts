import { fromCelsius, toCelsius } from './temperature';

describe('temperature', () => {
  it('converts fahrenheit to celsius', () => {
    expect(toCelsius(32)).toBeCloseTo(0);
    expect(toCelsius(212)).toBeCloseTo(100);
  });

  it('converts celsius to the selected units', () => {
    expect(fromCelsius(0, 'metric')).toBe(0);
    expect(fromCelsius(0, 'imperial')).toBeCloseTo(32);
    expect(fromCelsius(100, 'imperial')).toBeCloseTo(212);
  });
});
