import { useEffect } from 'react';
import { Route, Routes } from 'react-router';
import { CatalogPage } from '../pages/catalog-page/CatalogPage';
import { CartPage } from '../pages/cart-page/CartPage';
import { loadProducts } from '../../store/product-store/productsSlice';
import { useAppDispatch } from '../../store/hooks';
import { RootLayout } from './RootLayout';

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(loadProducts());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<CatalogPage />} />
        <Route path="cart" element={<CartPage />} />
      </Route>
    </Routes>
  );
}
