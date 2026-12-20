import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('redirects / to the characters page and shows the shared layout', async () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /^characters$/iu })).toBeInTheDocument();
  });

  it('renders the about page', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /^about$/iu })).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes', () => {
    renderAt('/unknown');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
