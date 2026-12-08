import React, { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  currentRoute: string;
  navigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, navigate }) => {
  const { user, totalItemCount, openCartDrawer, openAuthModal, openSearch } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHomeTop = currentRoute === '/' && !scrolled;

  const navItems = [
    { label: 'New Arrivals', path: '/collections' },
    { label: 'Women', path: '/women' },
    { label: 'Men', path: '/men' },
    { label: 'Atelier', path: '/#atelier-story' },
  ];

  const handleLinkClick = (path: string) => {
    setMobileMenuOpen(false);
    if (path === '/#atelier-story') {
      if (currentRoute !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById('atelier-story')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('atelier-story')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate(path);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          isHomeTop
            ? 'bg-transparent text-white border-b border-white/15'
            : 'bg-[#F7F7F5]/95 backdrop-blur-md text-[#111111] border-b border-[#E5E5E0]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -ml-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-editorial text-2xl sm:text-[26px] font-medium tracking-[0.22em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              VÉRON
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            {navItems.map((item) => {
              const isActive =
                item.path === currentRoute ||
                (item.path === '/collections' && currentRoute.startsWith('/collections'));
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.path)}
                  className={`group relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-opacity duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${
                    isActive ? 'opacity-100 font-medium' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-px origin-left transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isHomeTop ? 'bg-white' : 'bg-[#111111]'
                    } ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search, Account & Shopping Bag */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search collection"
              className="h-10 w-10 flex items-center justify-center opacity-85 hover:opacity-100 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => (user ? navigate('/account') : openAuthModal())}
              aria-label={user ? 'Account and orders' : 'Sign in'}
              className="h-10 px-2.5 flex items-center gap-2 text-[13px] opacity-85 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span className="hidden lg:inline">
                {user ? user.displayName?.split(' ')[0] || 'Account' : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Shopping bag with ${totalItemCount} items`}
              className="h-10 px-2.5 flex items-center gap-2 text-[13px] opacity-90 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span className="tabular-nums font-medium">{totalItemCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/45"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 left-0 bottom-0 w-[300px] max-w-[85vw] bg-[#F7F7F5] text-[#111111] flex flex-col justify-between p-6 border-r border-[#E5E5E0]"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E5E5E0]">
                  <span className="font-editorial text-2xl tracking-[0.22em]">VÉRON</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="h-11 w-11 flex items-center justify-center -mr-2 cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-5">
                  {navItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleLinkClick(item.path)}
                      className="text-left font-editorial text-3xl text-[#111111] hover:text-[#8C6B4F] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/cart');
                    }}
                    className="text-left font-editorial text-3xl text-[#111111] hover:text-[#8C6B4F] transition-colors cursor-pointer"
                  >
                    Shopping Bag ({totalItemCount})
                  </button>
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E5E5E0] space-y-3">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/account');
                    }}
                    className="w-full py-3 px-4 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
                  >
                    MY ACCOUNT & ORDERS
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal();
                    }}
                    className="w-full py-3 px-4 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
                  >
                    SIGN IN WITH GOOGLE
                  </button>
                )}
                <p className="text-xs text-[#5C5C56]">
                  Complimentary express shipping on orders above $250.
                </p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
