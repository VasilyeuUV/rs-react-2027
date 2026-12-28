import { render, screen } from '@testing-library/react';
import { Main } from './Main';

describe('Main', () => {
  it('renders children and supports a custom className', () => {
    const { rerender } = render(<Main>Main content</Main>);

    expect(screen.getByRole('main')).toHaveTextContent('Main content');
    expect(screen.getByRole('main')).not.toHaveClass('custom');

    rerender(<Main className="custom">Main content</Main>);
    expect(screen.getByRole('main')).toHaveClass('custom');
  });
});
