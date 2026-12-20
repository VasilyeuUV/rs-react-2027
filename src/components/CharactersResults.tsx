import type { CharactersState } from '../hooks/useCharacters';
import { buildQuery } from '../utils/query';
import { CharacterCard } from './CharacterCard';
import { Pagination } from './Pagination';
import './CharactersResults.css';

interface CharactersResultsProps {
  state: CharactersState;
  page: number;
  search: string;
  onRetry: () => void;
}

export function CharactersResults({ state, page, search, onRetry }: CharactersResultsProps) {
  if (state.status === 'loading') {
    return <output className="status">Loading characters...</output>;
  }
  if (state.status === 'error') {
    return (
      <div className="error-message">
        <p role="alert">{state.message}</p>
        {state.retryable && (
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }
  if (state.status === 'empty') {
    return <p>No characters found.</p>;
  }

  const query = buildQuery(page, search);
  return (
    <>
      <ul className="character-list">
        {state.data.results.map((character) => (
          <li key={character.id}>
            <CharacterCard character={character} to={`/characters/${character.id}?${query}`} />
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={state.data.info.pages} search={search} />
    </>
  );
}
