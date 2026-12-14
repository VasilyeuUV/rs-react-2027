import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Units } from '../types';
import { SearchBar } from './SearchBar';

interface HostProps {
  onSubmit: () => void;
  initialCity?: string;
}

function Host({ onSubmit, initialCity = '' }: HostProps) {
  const [city, setCity] = useState(initialCity);
  const [units, setUnits] = useState<Units>('metric');

  return (
    <SearchBar
      city={city}
      units={units}
      onCityChange={setCity}
      onUnitsChange={setUnits}
      onSubmit={onSubmit}
    />
  );
}

function setup(initialCity = '') {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  render(<Host onSubmit={onSubmit} initialCity={initialCity} />);
  return { user, onSubmit };
}

describe('SearchBar', () => {
  it('shows the city the user types', async () => {
    const { user } = setup();
    const input = screen.getByRole('searchbox', { name: /city/iu });
    await user.type(input, 'Berlin');
    expect(input).toHaveValue('Berlin');
  });

  it('switches units in both directions', async () => {
    const { user } = setup();
    const select = screen.getByRole('combobox', { name: /units/iu });
    await user.selectOptions(select, 'imperial');
    expect(select).toHaveValue('imperial');
    await user.selectOptions(select, 'metric');
    expect(select).toHaveValue('metric');
  });

  it('submits with the Enter key', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps the submit button disabled while the city is empty', async () => {
    const { user } = setup();
    const button = screen.getByRole('button', { name: /search/iu });
    expect(button).toBeDisabled();
    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    expect(button).toBeEnabled();
  });

  it('does not submit when the city is blank', async () => {
    const { user, onSubmit } = setup(' ');
    expect(screen.getByRole('button', { name: /search/iu })).toBeDisabled();
    await user.type(screen.getByRole('searchbox', { name: /city/iu }), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('enables the button for a prefilled city', () => {
    setup('Berlin');
    expect(screen.getByRole('button', { name: /search/iu })).toBeEnabled();
  });
});
