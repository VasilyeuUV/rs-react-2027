import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  it('replaces the hint with the weather card after search', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/enter a city/iu)).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: /city/iu }), 'Berlin');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.queryByText(/enter a city/iu)).not.toBeInTheDocument();
  });
});
