import { Link, useLocation, useParams } from 'react-router';
import { useCharacter } from '../hooks/useCharacter';
import type { Character } from '../types/character';
import './CharacterDetails.css';

export function CharacterDetails() {
  const { id } = useParams();
  const { state, retry } = useCharacter(id);
  const location = useLocation();
  const closeTo = `/characters${location.search}`;

  return (
    <aside className="character-details">
      <div className="character-details__header">
        <h2>Character details</h2>
        <Link className="character-details__close" to={closeTo}>
          Close details
        </Link>
      </div>
      {state.status === 'loading' && <output className="status">Loading character...</output>}
      {state.status === 'error' && (
        <div className="error-message">
          <p role="alert">{state.message}</p>
          {state.retryable && (
            <button type="button" onClick={retry}>
              Try again
            </button>
          )}
        </div>
      )}
      {state.status === 'success' && <CharacterFacts character={state.data} />}
    </aside>
  );
}

function CharacterFacts({ character }: { character: Character }) {
  return (
    <article className="character-details__card">
      <img src={character.image} alt={character.name} width={240} height={240} />
      <h3>{character.name}</h3>
      <dl className="character-details__facts">
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Type</dt>
        <dd>{character.type || '—'}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.originName}</dd>
        <dt>Location</dt>
        <dd>{character.locationName}</dd>
        <dt>Episodes</dt>
        <dd>{character.episode.length}</dd>
      </dl>
    </article>
  );
}
