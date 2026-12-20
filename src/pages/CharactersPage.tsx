import { useEffect } from 'react';
import { Outlet, useParams, useSearchParams } from 'react-router';
import { CharactersResults } from '../components/CharactersResults';
import { SearchForm } from '../components/SearchForm';
import { useCharacters } from '../hooks/useCharacters';
import { parsePage } from '../utils/parsePage';
import { buildQuery } from '../utils/query';
import './CharactersPage.css';

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id } = useParams();
  const parsedPage = parsePage(searchParams.get('page'));
  const page = parsedPage ?? 1;
  const rawSearch = searchParams.get('search') ?? '';
  const search = rawSearch.trim();
  const { state, retry } = useCharacters(page, search);

  useEffect(() => {
    const hasEmptySearch = searchParams.has('search') && !search;
    if (parsedPage === null || rawSearch !== search || hasEmptySearch) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(page));
      if (search) next.set('search', search);
      else next.delete('search');
      setSearchParams(next, { replace: true });
      return;
    }
    if (state.status === 'empty' && page > 1) {
      const next = new URLSearchParams(searchParams);
      next.set('page', '1');
      setSearchParams(next, { replace: true });
      return;
    }
    if (state.status === 'success' && page > state.data.info.pages) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(state.data.info.pages));
      setSearchParams(next, { replace: true });
    }
  }, [parsedPage, page, rawSearch, search, searchParams, setSearchParams, state]);

  const handleSearch = (nextSearch: string) => {
    setSearchParams(new URLSearchParams(buildQuery(1, nextSearch)));
  };

  return (
    <section className={id ? 'characters-page is-detail-open' : 'characters-page'}>
      <h2>Characters</h2>
      <SearchForm key={search} search={search} onSearch={handleSearch} />
      <div className="characters-layout">
        <div className="characters-list">
          <CharactersResults state={state} page={page} search={search} onRetry={retry} />
        </div>
        <Outlet />
      </div>
    </section>
  );
}
