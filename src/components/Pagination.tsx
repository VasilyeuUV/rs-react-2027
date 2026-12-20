import { Link } from 'react-router';
import { buildQuery } from '../utils/query';
import './Pagination.css';

interface PaginationProps {
  page: number;
  pages: number;
  search: string;
}

export function Pagination({ page, pages, search }: PaginationProps) {
  if (pages <= 1) return null;

  const previousPage = page > 1 ? page - 1 : null;
  const nextPage = page < pages ? page + 1 : null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {previousPage === null ? (
        <span aria-disabled="true">Previous</span>
      ) : (
        <Link to={`/characters?${buildQuery(previousPage, search)}`}>Previous</Link>
      )}
      <span aria-current="page">
        Page {page} of {pages}
      </span>
      {nextPage === null ? (
        <span aria-disabled="true">Next</span>
      ) : (
        <Link to={`/characters?${buildQuery(nextPage, search)}`}>Next</Link>
      )}
    </nav>
  );
}
