import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header', () => {
  it('renders children and supports a custom className', () => {
    const { rerender } = render(<Header>Header content</Header>);

    expect(screen.getByRole('banner')).toHaveTextContent('Header content');
    expect(screen.getByRole('banner')).not.toHaveClass('custom');

    rerender(<Header className="custom">Header content</Header>);
    expect(screen.getByRole('banner')).toHaveClass('custom');
  });
});
