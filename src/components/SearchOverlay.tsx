import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface SearchOverlayProps {
  navigate: (path: string) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ navigate }) => {
  const { products, isSearchOpen, closeSearch } = useStore();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQueryText('');
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q)
    );
  }, [queryText, products]);

  const quickQueries = ['Wool Coat', 'Cashmere', 'Tailoring', 'Merino', 'Trench'];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-black/50"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Search collection"
            className="relative z-10 w-full bg-[#F7F7F5] border-b border-[#E5E5E0] text-[#111111]"
          >
            <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-8">
              <div className="flex items-center gap-4 border-b border-[#111111] pb-4">
                <Search className="w-5 h-5 text-[#5C5C56] shrink-0" strokeWidth={1.5} />
                <input
                  ref={inputRef}
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Search coats, cashmere, tailoring, men or women..."
                  className="w-full bg-transparent text-lg sm:text-xl text-[#111111] placeholder:text-[#8E8E86] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="h-10 w-10 flex items-center justify-center text-[#5C5C56] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#5C5C56]">
                <span>Suggested:</span>
                {quickQueries.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQueryText(term)}
                    className="underline underline-offset-4 hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs tracking-[0.12em] text-[#5C5C56]">
                    {queryText.trim() ? `RESULTS (${results.length})` : 'FEATURED PIECES'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      closeSearch();
                      navigate('/collections');
                    }}
                    className="text-xs text-[#111111] inline-flex items-center gap-1.5 hover:text-[#8C6B4F] transition-colors cursor-pointer"
                  >
                    <span>Browse all pieces</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                {results.length === 0 ? (
                  <p className="py-10 text-sm text-[#5C5C56]">
                    No garments matched “{queryText}”. Try searching by wool, cashmere, blazer, or trousers.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 max-h-[55vh] overflow-y-auto pb-2">
                    {results.slice(0, 4).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          closeSearch();
                          navigate(`/product/${product.slug}`);
                        }}
                        className="group text-left cursor-pointer"
                      >
                        <div className="aspect-[3/4] bg-[#ECEAE4] overflow-hidden">
                          <ResilientImage
                            src={product.images[0]?.src || ''}
                            alt={product.name}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                              product.images[0]?.position || 'object-top'
                            }`}
                          />
                        </div>
                        <p className="mt-2.5 text-xs text-[#5C5C56] capitalize">
                          {product.category} · {product.subcategory}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-[#111111] group-hover:text-[#8C6B4F] transition-colors line-clamp-1">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums text-[#5C5C56]">
                          {formatPrice(product.price)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
