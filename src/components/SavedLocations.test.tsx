import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeSavedLocation } from '../test-utils/factories';
import { SavedLocations } from './SavedLocations';

describe('SavedLocations', () => {
  it('shows the empty state', () => {
    render(<SavedLocations items={[]} dispatch={vi.fn()} />);

    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('renders a table with one row per location', () => {
    const items = [
      makeSavedLocation(),
      makeSavedLocation({ id: 'paris', name: 'Paris', latitude: 48.85, longitude: 2.35 }),
    ];

    render(<SavedLocations items={items} dispatch={vi.fn()} />);

    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByRole('columnheader', { name: 'City' })).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
  });

  it('requests removal of the clicked location', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();
    const items = [
      makeSavedLocation(),
      makeSavedLocation({ id: 'paris', name: 'Paris', latitude: 48.85, longitude: 2.35 }),
    ];

    render(<SavedLocations items={items} dispatch={dispatch} />);
    await user.click(screen.getByRole('button', { name: /remove paris/iu }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'paris' });
  });
});
