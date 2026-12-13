import styles from './SavedLocations.module.css';

export function SavedLocations() {
  return (
    <section className={styles.list} aria-label="Saved locations">
      <h2 className={styles.title}>Saved locations</h2>
      <p className={styles.empty}>No saved locations yet.</p>
    </section>
  );
}
