import { Outlet } from 'react-router';
import { AppLayout } from '../common/layout/app-layout/AppLayout';
import { SiteFooter } from './site-footer/SiteFooter';
import { SiteHeader } from './site-header/SiteHeader';

export function RootLayout() {
  return (
    <AppLayout header={<SiteHeader />} footer={<SiteFooter />}>
      <Outlet />
    </AppLayout>
  );
}
