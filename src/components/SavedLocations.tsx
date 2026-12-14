import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../state/savedLocations';
import type { SavedLocation } from '../types';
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
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">City</th>
              <th scope="col">Temperature</th>
              <th scope="col">Condition</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <SavedLocationItem key={item.id} item={item} dispatch={dispatch} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
