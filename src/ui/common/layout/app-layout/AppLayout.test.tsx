import { render, screen } from '@testing-library/react';
import { AppLayout } from './AppLayout';

describe('AppLayout', () => {
  it('renders header, main and footer slots', () => {
    render(
      <AppLayout header={<span>Header</span>} footer={<span>Footer</span>}>
        Main
      </AppLayout>,
    );

    expect(screen.getByRole('banner')).toHaveTextContent('Header');
    expect(screen.getByRole('main')).toHaveTextContent('Main');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Footer');
  });

  it('omits header and footer when they are not provided', () => {
    render(<AppLayout>Main</AppLayout>);

    expect(screen.getByRole('main')).toHaveTextContent('Main');
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });
});
