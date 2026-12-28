import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  it('renders a pressed toggle and calls onToggle', () => {
    const onToggle = vi.fn();

    render(<ThemeToggle isDark={false} onToggle={onToggle} ariaLabel="Dark theme" />);

    const button = screen.getByRole('button', { name: 'Dark theme' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('renders the dark state and an optional visible label', () => {
    render(<ThemeToggle isDark onToggle={vi.fn()} ariaLabel="Dark theme" label="Dark" />);

    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Dark')).toBeInTheDocument();
  });
});
