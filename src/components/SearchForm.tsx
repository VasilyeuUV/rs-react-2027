import { useState } from 'react';
import type { FormEvent } from 'react';
import './SearchForm.css';

interface SearchFormProps {
  search: string;
  onSearch: (search: string) => void;
}

export function SearchForm({ search, onSearch }: SearchFormProps) {
  const [draft, setDraft] = useState(search);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextSearch = draft.trim();
    setDraft(nextSearch);
    onSearch(nextSearch);
  };

  return (
    <form className="search-form" aria-label="Search characters" onSubmit={handleSubmit}>
      <label htmlFor="character-search">Search characters</label>
      <input
        id="character-search"
        type="search"
        placeholder="Search by name"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}
