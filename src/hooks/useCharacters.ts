import { useEffect, useState } from 'react';
import { ApiError, fetchCharacters } from '../api/rickAndMortyApi';
import type { CharactersResponse } from '../types/character';

type LoadedState =
  | { status: 'success'; data: CharactersResponse }
  | { status: 'empty' }
  | { status: 'error'; message: string; retryable: boolean };

export type CharactersState = { status: 'loading' } | LoadedState;

interface LoadedResult {
  key: string;
  state: LoadedState;
}

function toCharactersError(error: unknown): LoadedState {
  if (!(error instanceof ApiError)) {
    return { status: 'error', message: 'Something went wrong.', retryable: false };
  }
  if (error.status === 404) return { status: 'empty' };
  return {
    status: 'error',
    message: error.message,
    retryable: error.status === null || error.status >= 500,
  };
}

export function useCharacters(page: number, search: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadedResult | null>(null);
  const requestKey = `${page}|${search}|${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchCharacters(page, search, controller.signal);
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          state: data.results.length === 0 ? { status: 'empty' } : { status: 'success', data },
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, state: toCharactersError(error) });
      }
    };
    void load();

    return () => controller.abort();
  }, [page, search, requestKey]);

  const state: CharactersState =
    result !== null && result.key === requestKey ? result.state : { status: 'loading' };

  return { state, retry: () => setAttempt((value) => value + 1) };
}
