import { Outlet } from 'react-router';

export function CharactersPage() {
  return (
    <section>
      <h2>Characters</h2>
      <Outlet />
    </section>
  );
}
