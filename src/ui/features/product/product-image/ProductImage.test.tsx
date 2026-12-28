import { fireEvent, render } from '@testing-library/react';
import { PRODUCTS_FIXTURE } from '../../../../data/local/products.fixture';
import type { Product } from '../../../../domain/product';
import { parseUrl } from '../../../../types/url-type/url';
import { ProductImage } from './ProductImage';

function createProductWithImage(): Product {
  const imageUrl = parseUrl('https://example.com/product.jpg');
  if (imageUrl === null) {
    throw new Error('Test image URL must be valid');
  }
  return { ...PRODUCTS_FIXTURE[0], imageUrl };
}

describe('ProductImage fallback', () => {
  it('renders a category emoji when imageUrl is null', () => {
    const { container } = render(<ProductImage product={PRODUCTS_FIXTURE[0]} />);

    expect(container).toHaveTextContent('👔');
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('ProductImage image', () => {
  it('renders the image when imageUrl is present', () => {
    const { container } = render(<ProductImage product={createProductWithImage()} />);
    const image = container.querySelector('img');

    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('src', 'https://example.com/product.jpg');
  });
});

describe('ProductImage error', () => {
  it('falls back when the image fails to load', () => {
    const { container } = render(<ProductImage product={createProductWithImage()} />);
    const image = container.querySelector('img');

    if (image === null) {
      throw new Error('Image was not rendered');
    }

    fireEvent.error(image);

    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('👔');
  });
});
