import { useState } from 'react';
import styles from './ErrorTrigger.module.css';

interface ErrorTriggerProps {
  label: string;
}

export function ErrorTrigger({ label }: ErrorTriggerProps) {
  const [crashed, setCrashed] = useState(false);

  if (crashed) {
    throw new Error('Simulated render error');
  }

  return (
    <button type="button" className={styles.trigger} onClick={() => setCrashed(true)}>
      {label}
    </button>
  );
}
