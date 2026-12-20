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

export function useCharacter(id?: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadedResult | null>(null);

  useEffect(() => {
    if (id === undefined) return;

    const characterId = id;
    const controller = new AbortController();
    const key = `${characterId}|${attempt}`;

    const load = async () => {
      try {
        const data = await fetchCharacter(characterId, controller.signal);
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: 'success', data } });
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult({ key, state: toCharacterError(error) });
      }
    };
    void load();

    return () => controller.abort();
  }, [id, attempt]);

  let state: CharacterState;
  if (id === undefined) {
    state = { status: 'error', message: 'Character not found.', retryable: false };
  } else if (result !== null && result.key === `${id}|${attempt}`) {
    state = result.state;
  } else {
    state = { status: 'loading' };
  }

  return { state, retry: () => setAttempt((value) => value + 1) };
}
