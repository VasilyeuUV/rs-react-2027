import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('renders children and supports a custom className', () => {
    const { rerender } = render(<Footer>Footer content</Footer>);

    expect(screen.getByRole('contentinfo')).toHaveTextContent('Footer content');
    expect(screen.getByRole('contentinfo')).not.toHaveClass('custom');

    rerender(<Footer className="custom">Footer content</Footer>);
    expect(screen.getByRole('contentinfo')).toHaveClass('custom');
  });
});
