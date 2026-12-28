import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { PRODUCTS_FIXTURE } from '../../data/local/products.fixture';
import { createAppStore } from '../../store/store';
import { App } from './App';
import { SITE } from '../../configs/siteConfig';
import { CART_UI_TEXT } from '../features/cart/cartUiConstants';
import { ThemeProvider } from '../theme/theme-provider/ThemeProvider';

function renderApp() {
  const store = createAppStore({
    productRepository: {
      getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
    },
  });

  render(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  );
}

describe('App', () => {
  it('renders the site shell', async () => {
    renderApp();

    const header = screen.getByRole('banner');
    const footer = screen.getByRole('contentinfo');

    expect(within(header).getByText(SITE.name)).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(within(footer).getByText(new RegExp(String(SITE.year), 'u'))).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: PRODUCTS_FIXTURE[0].title }),
    ).toBeInTheDocument();
  });

  it('links to the repository and task specification', async () => {
    renderApp();
    await screen.findByRole('heading', { name: PRODUCTS_FIXTURE[0].title });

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

  it('navigates to the cart and back to the catalog', async () => {
    renderApp();
    await screen.findByRole('heading', { name: PRODUCTS_FIXTURE[0].title });

    expect(screen.queryByRole('link', { name: SITE.navigation.catalog })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^Cart:/u }));
    expect(await screen.findByRole('heading', { name: CART_UI_TEXT.title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: SITE.navigation.catalog }));
    expect(
      await screen.findByRole('heading', { name: PRODUCTS_FIXTURE[0].title }),
    ).toBeInTheDocument();
  });
});
