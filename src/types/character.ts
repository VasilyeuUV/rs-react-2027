export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  originName: string;
  locationName: string;
  image: string;
  episode: string[];
}

export interface CharactersInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: CharactersInfo;
  results: Character[];
}
