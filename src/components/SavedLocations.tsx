import type { Dispatch } from 'react';
import type { SavedLocation } from '../types';
import type { SavedLocationsAction } from '../state/savedLocations';
import { SavedLocationItem } from './SavedLocationItem';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  items: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocations({ items, dispatch }: SavedLocationsProps) {
  return (
    <section className={styles.list} aria-label="Saved locations">
      <h2 className={styles.title}>Saved locations</h2>

      {items.length === 0 ? (
        <p className={styles.empty}>No saved locations yet.</p>
      ) : (
        <ul className={styles.items}>
          {items.map((item) => (
            <SavedLocationItem key={item.id} item={item} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
