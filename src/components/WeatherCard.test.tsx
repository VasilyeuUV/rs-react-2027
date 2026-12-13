import { render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('renders the city and the rounded metric temperature', () => {
    render(<WeatherCard city="Berlin" units="metric" tempC={21.3} code={3} />);

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText(/21\s°C/u)).toBeInTheDocument();
  });

  it('converts the stored celsius value to fahrenheit', () => {
    render(<WeatherCard city="Berlin" units="imperial" tempC={21.3} code={3} />);

    expect(screen.getByText(/70\s°F/u)).toBeInTheDocument();
  });

  it('describes the weather code', () => {
    render(<WeatherCard city="Berlin" units="metric" tempC={21.3} code={3} />);

    expect(screen.getByText(/overcast/iu)).toBeInTheDocument();
  });
});
