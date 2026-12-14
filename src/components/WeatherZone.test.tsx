import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CurrentWeather, SearchResult, Units } from '../types';
import { WeatherZone } from './WeatherZone';

const weather: CurrentWeather = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  tempC: 21.3,
  code: 3,
};

interface ZoneOptions {
  units?: Units;
  isSaved?: boolean;
  onSave?: (data: CurrentWeather) => void;
}

function renderZone(result: SearchResult, options: ZoneOptions = {}) {
  const onSave = options.onSave ?? vi.fn();

  render(
    <WeatherZone
      result={result}
      units={options.units ?? 'metric'}
      isSaved={options.isSaved ?? false}
      onSave={onSave}
    />,
  );

  return onSave;
}

describe('WeatherZone', () => {
  it('shows the hint when idle', () => {
    renderZone({ status: 'idle' });

    expect(screen.getByText(/enter a city/iu)).toBeInTheDocument();
  });

  it('shows the loading indicator', () => {
    renderZone({ status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
  });

  it('shows the error message', () => {
    renderZone({ status: 'error', message: 'City not found' });

    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });
});

describe('WeatherZone save', () => {
  it('renders the weather and saves the current place', async () => {
    const user = userEvent.setup();
    const onSave = renderZone({ status: 'success', data: weather });

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/21\s°C/u)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^save$/iu }));

    expect(onSave).toHaveBeenCalledWith(weather);
  });

  it('shows fahrenheit for imperial units', () => {
    renderZone({ status: 'success', data: weather }, { units: 'imperial' });

    expect(screen.getByText(/70\s°F/u)).toBeInTheDocument();
  });

  it('marks an already saved place', () => {
    renderZone({ status: 'success', data: weather }, { isSaved: true });

    expect(screen.getByRole('button', { name: /saved/iu })).toBeDisabled();
  });
});
