import { Link } from 'react-router';
import type { Character } from '../types/character';
import './CharacterCard.css';

interface CharacterCardProps {
  character: Character;
  to: string;
}

export function CharacterCard({ character, to }: CharacterCardProps) {
  return (
    <article className="character-card">
      <Link className="character-card__link" to={to}>
        <img src={character.image} alt={character.name} width={180} height={180} />
        <h3>{character.name}</h3>
        <p>
          {character.status} — {character.species}
        </p>
      </Link>
    </article>
  );
}
