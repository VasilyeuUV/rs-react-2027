import type { Character, CharactersResponse } from '../types/character';

const API_BASE = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
  readonly status: number | null;

  constructor(status: number | null, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface CharacterDto {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: { name: string };
  location: { name: string };
  image: string;
  episode: string[];
}

interface CharactersInfoDto {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

interface CharactersResponseDto {
  info: CharactersInfoDto;
  results: CharacterDto[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCharacterDto(value: unknown): value is CharacterDto {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'number' || typeof value.name !== 'string') return false;
  if (typeof value.status !== 'string' || typeof value.species !== 'string') return false;
  if (typeof value.type !== 'string' || typeof value.gender !== 'string') return false;
  if (typeof value.image !== 'string' || !Array.isArray(value.episode)) return false;
  if (!value.episode.every((item) => typeof item === 'string')) return false;
  const origin = value.origin;
  const location = value.location;
  return (
    isRecord(origin) &&
    typeof origin.name === 'string' &&
    isRecord(location) &&
    typeof location.name === 'string'
  );
}

function isCharactersResponseDto(value: unknown): value is CharactersResponseDto {
  if (!isRecord(value)) return false;
  const { info, results } = value;
  if (!isRecord(info) || !Array.isArray(results)) return false;
  if (!results.every((item) => isCharacterDto(item))) return false;
  return (
    typeof info.count === 'number' &&
    typeof info.pages === 'number' &&
    (info.next === null || typeof info.next === 'string') &&
    (info.prev === null || typeof info.prev === 'string')
  );
}

function mapCharacter(dto: CharacterDto): Character {
  return {
    id: dto.id,
    name: dto.name,
    status: dto.status,
    species: dto.species,
    type: dto.type,
    gender: dto.gender,
    originName: dto.origin.name,
    locationName: dto.location.name,
    image: dto.image,
    episode: dto.episode,
  };
}

async function requestJson(url: string, resource: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(null, 'Could not reach the server. Check your connection.');
  }
  if (!response.ok) {
    const message = `Could not load ${resource} (HTTP ${response.status}).`;
    throw new ApiError(response.status, message);
  }
  try {
    return await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(null, 'The server returned an invalid response.');
  }
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  const name = search.trim();
  if (name) params.set('name', name);
  const url = `${API_BASE}/character?${params.toString()}`;
  const data = await requestJson(url, 'characters', signal);
  if (!isCharactersResponseDto(data)) {
    throw new ApiError(null, 'The server returned an unexpected response.');
  }
  return { info: data.info, results: data.results.map(mapCharacter) };
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const url = `${API_BASE}/character/${encodeURIComponent(id)}`;
  const data = await requestJson(url, 'character', signal);
  if (!isCharacterDto(data)) {
    throw new ApiError(null, 'The server returned an unexpected response.');
  }
  return mapCharacter(data);
}
