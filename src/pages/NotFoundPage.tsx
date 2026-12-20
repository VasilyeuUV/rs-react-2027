import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section>
      <h2>404 — Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/characters?page=1">Back to characters</Link>
    </section>
  );
}
