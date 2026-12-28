import { render, screen } from '@testing-library/react';
import { PRODUCTS_FIXTURE } from '../../../../data/local/products.fixture';
import { formatPriceCents } from '../../../../lib/format-price/formatPriceCents';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  it('renders product details', () => {
    const product = PRODUCTS_FIXTURE[0];
    render(<ProductCard product={product} />);

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument();
    expect(screen.getByText(product.category)).toBeInTheDocument();
    expect(screen.getByText(formatPriceCents(product.priceCents))).toBeInTheDocument();
  });

  it('renders the action slot', () => {
    render(
      <ProductCard
        product={PRODUCTS_FIXTURE[0]}
        action={<button type="button">Add to cart</button>}
      />,
    );

    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeInTheDocument();
  });
});
