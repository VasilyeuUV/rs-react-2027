import { useEffect, useState } from 'react';
import { ApiError, fetchCharacter } from '../api/rickAndMortyApi';
import type { Character } from '../types/character';

type LoadedState =
  | { status: 'success'; data: Character }
  | { status: 'error'; message: string; retryable: boolean };

export type CharacterState = { status: 'loading' } | LoadedState;

interface LoadedResult {
  key: string;
  state: LoadedState;
}

function toCharacterError(error: unknown): LoadedState {
  if (!(error instanceof ApiError)) {
    return { status: 'error', message: 'Something went wrong.', retryable: false };
  }
  if (error.status === 404) {
    return { status: 'error', message: 'Character not found.', retryable: false };
  }
  return {
    status: 'error',
    message: error.message,
    retryable: error.status === null || error.status >= 500,
  };
}

export function useCharacter(id: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadedResult | null>(null);
  const requestKey = `${id}|${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchCharacter(id, controller.signal);
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, state: { status: 'success', data } });
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, state: toCharacterError(error) });
      }
    };
    void load();

    return () => controller.abort();
  }, [id, requestKey]);

  const state: CharacterState =
    result !== null && result.key === requestKey ? result.state : { status: 'loading' };

  return { state, retry: () => setAttempt((value) => value + 1) };
}
