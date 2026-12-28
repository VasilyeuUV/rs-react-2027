import { Route, Routes } from 'react-router';
import { RootLayout } from './RootLayout';

export function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<div />} />
      </Route>
    </Routes>
  );
}
