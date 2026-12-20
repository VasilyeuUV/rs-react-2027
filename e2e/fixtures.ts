export interface CharacterFixture {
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

export const CHARACTER_PAGES: CharacterFixture[][] = [
  [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)' },
      location: { name: 'Citadel of Ricks' },
      image: '/favicon.svg',
      episode: ['https://rickandmortyapi.com/api/episode/1'],
    },
    {
      id: 2,
      name: 'Morty Smith',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)' },
      location: { name: 'Earth (C-137)' },
      image: '/favicon.svg',
      episode: ['https://rickandmortyapi.com/api/episode/2'],
    },
  ],
  [
    {
      id: 3,
      name: 'Summer Smith',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Female',
      origin: { name: 'Earth (C-137)' },
      location: { name: 'Earth (C-137)' },
      image: '/favicon.svg',
      episode: ['https://rickandmortyapi.com/api/episode/3'],
    },
    {
      id: 4,
      name: 'Beth Smith',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Female',
      origin: { name: 'Earth (C-137)' },
      location: { name: 'Earth (C-137)' },
      image: '/favicon.svg',
      episode: ['https://rickandmortyapi.com/api/episode/4'],
    },
  ],
];

export const CHARACTERS = CHARACTER_PAGES.flat();
