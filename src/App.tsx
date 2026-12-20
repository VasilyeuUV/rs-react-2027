import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { CharactersPage } from './pages/CharactersPage';
import { CharacterDetails } from './pages/CharacterDetails';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/characters?page=1" replace />} />
        <Route path="characters" element={<CharactersPage />}>
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
