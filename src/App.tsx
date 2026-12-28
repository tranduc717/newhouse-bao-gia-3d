import { lazy, Suspense, useEffect, useRef } from 'react';
import { useRoute } from './lib/router';
import { LazyMotion, domAnimation, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { Header, MobileNav } from './components/Nav';
import Footer from './components/Footer';
import Overview from './pages/Overview';
import Placeholder from './pages/Placeholder';
import { MENU } from './menu';

const SaBanPage = lazy(() => import('./pages/SaBanPage'));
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
const QuickQuotePage = lazy(() => import('./pages/QuickQuotePage'));
const LookupPage = lazy(() => import('./pages/LookupPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));

const PAGES: Record<string, React.ComponentType> = {
  '': Overview, 'sa-ban': SaBanPage, 'mo-hinh-3d': SaBanPage, 'du-toan': EstimatePage, 'tien-do': SchedulePage, 'phuong-an': ChoicesPage,
  'cong-trinh': SitePage, 'ho-so': DesignPage, 'xin-phep': PermitPage, 'hop-dong': ContractsPage, 'vat-tu': MaterialsPage,
  'bao-hanh': WarrantyPage, 'lien-he': ContactPage, 'dieu-khoan': LegalPage, 'bao-gia-nhanh': QuickQuotePage, 'tra-cuu': LookupPage,
};

export default function App() {
  const route = useRoute();
  const still = useReducedMotion();
  const first = useRef(true);
  useEffect(() => {
    if (route === 'mo-hinh-3d') { window.location.replace('#sa-ban'); return; }
    first.current = false; window.scrollTo(0, 0);
    const it = MENU.find(x => x.path === route);
    document.title = `${it?.label ?? (route === 'dieu-khoan' ? 'Điều khoản và bảo mật' : 'NEW HOUSE')} · NEW HOUSE báo giá xây nhà`;
  }, [route]);
  const Page = PAGES[route];
  return <LazyMotion features={domAnimation} strict>
    <div className="paper flex min-h-dvh flex-col pb-14 lg:pb-0">
      <Header route={route} />
      <main className="mx-auto w-full max-w-[1240px] flex-1">
        <Suspense fallback={<div className="label-mono grid min-h-dvh place-items-center">Đang tải…</div>}>
          {/* chuyển trang: chỉ mờ dần, không dịch chuyển; trang đầu hiện ngay */}
          <m.div key={route} initial={first.current || still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>{Page ? <Page /> : <Placeholder route={route} />}</m.div>
        </Suspense>
      </main>
      <Footer />
      <MobileNav route={route} />
    </div>
  </LazyMotion>;
}
