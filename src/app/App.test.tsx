import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { SITE } from './siteConfig';

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the site shell', () => {
    renderApp();

    const header = screen.getByRole('banner');
    const footer = screen.getByRole('contentinfo');

    expect(within(header).getByText(SITE.name)).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(within(footer).getByText(new RegExp(String(SITE.year), 'u'))).toBeInTheDocument();
  });

  it('links to the repository and task specification', () => {
    renderApp();

    const footer = screen.getByRole('contentinfo');

    expect(within(footer).getByRole('link', { name: SITE.github.label })).toHaveAttribute(
      'href',
      SITE.github.url,
    );
    expect(within(footer).getByRole('link', { name: SITE.task.label })).toHaveAttribute(
      'href',
      SITE.task.url,
    );
  });
});
