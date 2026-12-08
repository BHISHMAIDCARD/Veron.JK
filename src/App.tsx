import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { SearchOverlay } from './components/SearchOverlay';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { RazorpayPaymentPage } from './pages/RazorpayPaymentPage';
import { PaymentReturnPage } from './pages/PaymentReturnPage';

function parseHashRoute(): string {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '') return '/';
  return raw.startsWith('/') ? raw : `/${raw}`;
}

const AppShell: React.FC = () => {
  const [route, setRoute] = useState<string>(parseHashRoute);
  const { toast } = useStore();

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (window.location.hash === `#${cleanPath}`) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = `#${cleanPath}`;
  }, []);

  const [pathname, queryString = ''] = route.split('?');

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return <HomePage navigate={navigate} />;
    }
    if (pathname === '/women') {
      return <CatalogPage categoryFilter="women" navigate={navigate} />;
    }
    if (pathname === '/men') {
      return <CatalogPage categoryFilter="men" navigate={navigate} />;
    }
    if (pathname === '/collections') {
      return <CatalogPage categoryFilter="all" navigate={navigate} />;
    }
    if (pathname.startsWith('/product/')) {
      const slug = decodeURIComponent(pathname.replace('/product/', ''));
      return <ProductDetailPage slug={slug} navigate={navigate} />;
    }
    if (pathname === '/cart') {
      return <CartPage navigate={navigate} />;
    }
    if (pathname === '/checkout') {
      return <CheckoutPage navigate={navigate} />;
    }
    if (pathname === '/payment/razorpay') {
      return <RazorpayPaymentPage queryString={queryString} navigate={navigate} />;
    }
    if (pathname === '/payment/return') {
      return <PaymentReturnPage queryString={queryString} navigate={navigate} />;
    }
    if (pathname === '/account') {
      return <AccountPage navigate={navigate} />;
    }
    return <HomePage navigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111111]">
      <Navbar currentRoute={pathname} navigate={navigate} />

      <main className="flex-1">{renderPage()}</main>

      <Footer navigate={navigate} />

      <CartDrawer navigate={navigate} />
      <AuthModal />
      <SearchOverlay navigate={navigate} />

      {/* Subtle Editorial Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 bg-[#111111] text-[#F7F7F5] px-5 py-3 text-xs tracking-[0.06em] shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
