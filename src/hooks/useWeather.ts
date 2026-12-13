import { useEffect, useState } from 'react';
import { fetchWeather, NETWORK_ERROR, WeatherError } from '../api/weather';
import type { SearchRequest, SearchResult } from '../types';

interface Settled {
  request: SearchRequest;
  result: SearchResult;
}

export function useWeather(request: SearchRequest | null): SearchResult {
  const [settled, setSettled] = useState<Settled | null>(null);

  const result: SearchResult =
    request === null
      ? { status: 'idle' }
      : settled !== null && settled.request === request
        ? settled.result
        : { status: 'loading' };

  useEffect(() => {
    if (request === null) return;

    const controller = new AbortController();

    fetchWeather(request.city, request.units, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setSettled({ request, result: { status: 'success', data } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof WeatherError ? error.message : NETWORK_ERROR;
        setSettled({ request, result: { status: 'error', message } });
      });

    return () => controller.abort();
  }, [request]);

  return result;
}
