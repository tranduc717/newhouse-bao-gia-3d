import { lazy, Suspense, useEffect } from 'react';
import { useRoute } from './lib/router';
import { MobileHeader, MobileNav, Sidebar } from './components/Nav';
import RightPanel from './components/RightPanel';
import Footer from './components/Footer';
import Overview from './pages/Overview';
import Placeholder from './pages/Placeholder';
import { MENU } from './menu';

const Model3DPage = lazy(() => import('./pages/Model3DPage'));
const EstimatePage = lazy(() => import('./pages/EstimatePage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const ChoicesPage = lazy(() => import('./pages/ChoicesPage'));
const SitePage = lazy(() => import('./pages/SitePage'));
const DesignPage = lazy(() => import('./pages/DesignPage'));
const PermitPage = lazy(() => import('./pages/PermitPage'));
const ContractsPage = lazy(() => import('./pages/ContractsPage'));
const MaterialsPage = lazy(() => import('./pages/MaterialsPage'));
const WarrantyPage = lazy(() => import('./pages/WarrantyPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

const PAGES: Record<string, React.ComponentType> = {
  '': Overview, 'mo-hinh-3d': Model3DPage, 'du-toan': EstimatePage, 'tien-do': SchedulePage, 'phuong-an': ChoicesPage,
  'cong-trinh': SitePage, 'ho-so': DesignPage, 'xin-phep': PermitPage, 'hop-dong': ContractsPage, 'vat-tu': MaterialsPage,
  'bao-hanh': WarrantyPage, 'lien-he': ContactPage,
};
/** Trang rộng: không có cột phải, nội dung tràn hết bề ngang */
const WIDE = new Set(['mo-hinh-3d', 'du-toan', 'tien-do', 'phuong-an', 'hop-dong']);

export default function App() {
  const route = useRoute();
  useEffect(() => { window.scrollTo(0, 0); const m = MENU.find(x => x.path === route); document.title = `${m?.label ?? 'NEW HOUSE'} · NEW HOUSE báo giá 3D`; }, [route]);
  const wide = WIDE.has(route);
  const Page = PAGES[route];
  return <div className="flex min-h-dvh">
    <Sidebar route={route} />
    <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
      <MobileHeader />
      <main className={`flex-1 ${wide ? '' : 'mx-auto w-full max-w-5xl'}`}>
        <Suspense fallback={<div className="grid min-h-dvh place-items-center text-navy/60">Đang tải…</div>}>{Page ? <Page /> : <Placeholder route={route} />}</Suspense>
      </main>
      <Footer />
    </div>
    {!wide && route !== 'lien-he' && <RightPanel />}
    <MobileNav route={route} />
  </div>;
}
