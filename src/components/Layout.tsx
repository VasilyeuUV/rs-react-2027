import { NavLink, Outlet } from 'react-router';
import './Layout.css';

export function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Character Catalog</h1>
        <nav aria-label="Main navigation">
          <NavLink to="/characters?page=1">Characters</NavLink>
          <NavLink to="/about" end>
            About
          </NavLink>
        </nav>
      </header>
      <main className="app-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>Character Catalog — RS School React Task 2. Data from the Rick and Morty API.</p>
      </footer>
    </div>
  );
}
