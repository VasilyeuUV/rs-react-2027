import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export function useLocalStorage<T>(
  key: string,
  initial: T,
  parse: (value: unknown) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return initial;

    try {
      return parse(JSON.parse(raw));
    } catch {
      window.localStorage.removeItem(key);
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage may be unavailable (quota, private mode): the app keeps working in memory
    }
  }, [key, value]);

  return [value, setValue];
}
