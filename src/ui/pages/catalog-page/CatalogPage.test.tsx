import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { PRODUCTS_FIXTURE } from '../../../data/local/products.fixture';
import { PRODUCTS_STATUS } from '../../../store/product-store/productsConstants';
import { createAppStore } from '../../../store/store';
import type { RootState } from '../../../store/store';
import { PRODUCTS_UI_TEXT } from '../../features/product/productsUiConstants';
import { CatalogPage } from './CatalogPage';

type ProductsState = RootState['products'];

function renderCatalog(products: ProductsState) {
  const store = createAppStore(
    {
      productRepository: {
        getAll: () => Promise.resolve(PRODUCTS_FIXTURE),
      },
    },
    { products },
  );

  render(
    <Provider store={store}>
      <CatalogPage />
    </Provider>,
  );
}

describe('CatalogPage loading', () => {
  it.each([PRODUCTS_STATUS.idle, PRODUCTS_STATUS.loading])(
    'shows loading for the %s status',
    (status) => {
      renderCatalog({ items: [], status, error: null });

      expect(screen.getByRole('status')).toHaveTextContent(PRODUCTS_UI_TEXT.loading);
    },
  );
});

describe('CatalogPage error', () => {
  it('shows the error from the store', () => {
    const error = 'Products are unavailable';
    renderCatalog({ items: [], status: PRODUCTS_STATUS.error, error });

    expect(screen.getByRole('alert')).toHaveTextContent(error);
  });

  it('uses the fallback error message', () => {
    renderCatalog({ items: [], status: PRODUCTS_STATUS.error, error: null });

    expect(screen.getByRole('alert')).toHaveTextContent(PRODUCTS_UI_TEXT.error);
  });
});

describe('CatalogPage empty', () => {
  it('shows the empty state instead of the grid', () => {
    renderCatalog({ items: [], status: PRODUCTS_STATUS.ready, error: null });

    expect(screen.getByText(PRODUCTS_UI_TEXT.empty)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('CatalogPage products', () => {
  it('renders the heading and product cards', () => {
    renderCatalog({
      items: PRODUCTS_FIXTURE,
      status: PRODUCTS_STATUS.ready,
      error: null,
    });

    expect(screen.getByRole('heading', { name: PRODUCTS_UI_TEXT.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: PRODUCTS_FIXTURE[0].title })).toBeInTheDocument();
  });
});
