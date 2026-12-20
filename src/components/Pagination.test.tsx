import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Pagination } from './Pagination';

function renderPagination(page: number, pages: number, search = '') {
  return render(
    <MemoryRouter>
      <Pagination page={page} pages={pages} search={search} />
    </MemoryRouter>,
  );
}

describe('Pagination middle page', () => {
  it('renders previous and next links that keep the search', () => {
    renderPagination(2, 3, 'rick');

    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/characters?page=1&search=rick',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/characters?page=3&search=rick',
    );
    expect(screen.getByText('Page 2 of 3')).toHaveAttribute('aria-current', 'page');
  });
});

describe('Pagination boundaries', () => {
  it('disables previous on the first page', () => {
    renderPagination(1, 3);

    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.getByText('Previous')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('disables next on the last page', () => {
    renderPagination(3, 3);

    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByText('Next')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('Pagination single page', () => {
  it('renders nothing when there is only one page', () => {
    renderPagination(1, 1);
    expect(screen.queryByRole('navigation', { name: /pagination/iu })).not.toBeInTheDocument();
  });
});
