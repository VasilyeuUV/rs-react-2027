// src/app/RootLayout.tsx
import { Outlet } from 'react-router';
import { AppLayout } from '../shared/ui/layout/app-layout/AppLayout';
import { SiteFooter } from '../app/site-footer/SiteFooter';
import { SiteHeader } from '../app/site-header/SiteHeader';

export function RootLayout() {
  return (
    <AppLayout header={<SiteHeader />} footer={<SiteFooter />}>
      <Outlet />
    </AppLayout>
  );
}
