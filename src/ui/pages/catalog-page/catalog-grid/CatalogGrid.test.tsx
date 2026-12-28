import { render, screen } from '@testing-library/react';
import { PRODUCTS_FIXTURE } from '../../../../data/local/products.fixture';
import { CatalogGrid } from './CatalogGrid';

describe('CatalogGrid', () => {
  it('renders a card for each product', () => {
    const products = PRODUCTS_FIXTURE.slice(0, 2);
    render(<CatalogGrid products={products} />);

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: products[0].title })).toBeInTheDocument();
  });

  it('passes a rendered action to every card', () => {
    render(
      <CatalogGrid
        products={PRODUCTS_FIXTURE.slice(0, 1)}
        renderAction={() => <button type="button">Add</button>}
      />,
    );

    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});
