import { render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('renders the city name and the metric unit', () => {
    render(<WeatherCard city="Berlin" units="metric" />);

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/°C/u)).toBeInTheDocument();
  });

  it('shows the temperature unit for the selected system', () => {
    render(<WeatherCard city="Berlin" units="imperial" />);

    expect(screen.getByText(/°F/u)).toBeInTheDocument();
  });
});
