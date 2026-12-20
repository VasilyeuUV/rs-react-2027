import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('renders a labelled input with the given value', () => {
    render(<SearchForm search="rick" onSearch={vi.fn()} />);

    expect(screen.getByRole('searchbox', { name: /search characters/iu })).toHaveValue('rick');
  });

  it('submits the trimmed value', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn<(search: string) => void>();
    render(<SearchForm search="rick" onSearch={onSearch} />);

    await user.clear(screen.getByRole('searchbox', { name: /search characters/iu }));
    await user.type(screen.getByRole('searchbox', { name: /search characters/iu }), '  morty  ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('morty');
  });
});
