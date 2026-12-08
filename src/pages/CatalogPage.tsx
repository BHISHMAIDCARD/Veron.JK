import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ApparelCategory, ApparelSize, ApparelSubcategory } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps {
  categoryFilter: 'all' | ApparelCategory;
  navigate: (path: string) => void;
}

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

const SUBCATEGORIES: ('All' | ApparelSubcategory)[] = [
  'All',
  'Outerwear',
  'Tailoring',
  'Knitwear',
  'Trousers',
  'Skirts',
];

const SIZES: ('All' | ApparelSize)[] = ['All', 'XS', 'S', 'M', 'L', 'XL'];

export const CatalogPage: React.FC<CatalogPageProps> = ({ categoryFilter, navigate }) => {
  const { products } = useStore();
  const [selectedGender, setSelectedGender] = useState<'all' | ApparelCategory>(categoryFilter);
  const [selectedSubcategory, setSelectedSubcategory] = useState<'All' | ApparelSubcategory>('All');
  const [selectedSize, setSelectedSize] = useState<'All' | ApparelSize>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Keep gender in sync when route switches between /women, /men, /collections
  React.useEffect(() => {
    setSelectedGender(categoryFilter);
    setSelectedSubcategory('All');
    setSelectedSize('All');
  }, [categoryFilter]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedGender !== 'all') {
      list = list.filter((p) => p.category === selectedGender);
    }

    if (selectedSubcategory !== 'All') {
      list = list.filter((p) => p.subcategory === selectedSubcategory);
    }

    if (selectedSize !== 'All') {
      list = list.filter((p) => p.sizes.includes(selectedSize));
    }

    if (sortBy === 'newest') {
      list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    } else if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return list;
  }, [products, selectedGender, selectedSubcategory, selectedSize, sortBy]);

  const pageMeta =
    categoryFilter === 'women'
      ? {
          kicker: 'WOMENSWEAR · AUTUMN / WINTER 2026',
          title: 'Women’s Collection',
          subtitle:
            'Elongated double-faced wool coats, crisp monochrome tailoring, and four-ply Italian cashmere.',
        }
      : categoryFilter === 'men'
        ? {
            kicker: 'MENSWEAR · AUTUMN / WINTER 2026',
            title: 'Men’s Collection',
            subtitle:
              'Architectural Biella wool overcoats, five-gauge Scottish merino knitwear, and relaxed flannel tailoring.',
          }
        : {
            kicker: 'ARCHIVE & NEW ARRIVALS · 2026',
            title: 'Complete Collection',
            subtitle:
              'Explore our full seasonal edit across menswear and womenswear outerwear, tailoring, and knitwear.',
          };

  const resetFilters = () => {
    setSelectedGender(categoryFilter);
    setSelectedSubcategory('All');
    setSelectedSize('All');
    setSortBy('featured');
  };

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
      {/* Editorial Category Header */}
      <div className="pb-10 border-b border-[#E5E5E0] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.16em] text-[#5C5C56]">{pageMeta.kicker}</p>
          <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium">{pageMeta.title}</h1>
          <p className="mt-3 text-sm sm:text-base text-[#5C5C56] leading-relaxed">
            {pageMeta.subtitle}
          </p>
        </div>
        <p className="text-xs tracking-[0.1em] text-[#5C5C56] tabular-nums shrink-0">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'PIECE' : 'PIECES'}
        </p>
      </div>

      {/* Filter & Sort Controls */}
      <div className="py-6 border-b border-[#E5E5E0] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-4">
          {categoryFilter === 'all' && (
            <div className="flex items-center gap-1 p-1 bg-[#ECEBE6]">
              {(['all', 'women', 'men'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGender(g)}
                  className={`px-3.5 py-1.5 text-xs capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    selectedGender === g
                      ? 'bg-white text-[#111111] font-medium'
                      : 'text-[#5C5C56] hover:text-[#111111]'
                  }`}
                >
                  {g === 'all' ? 'All' : g}
                </button>
              ))}
            </div>
          )}

          {/* Subcategory filter buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
            {SUBCATEGORIES.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-3.5 py-2 text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSubcategory === sub
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#DCDbd4] bg-white text-[#5C5C56] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Size filter */}
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="catalog-size-select" className="text-[#5C5C56]">
              Size
            </label>
            <select
              id="catalog-size-select"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value as 'All' | ApparelSize)}
              className="h-9 px-3 bg-white border border-[#D8D7D0] text-[#111111] text-xs focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sizes' : s}
                </option>
              ))}
            </select>
          </div>

          {/* Sort select */}
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="catalog-sort-select" className="text-[#5C5C56]">
              Sort
            </label>
            <select
              id="catalog-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 px-3 bg-white border border-[#D8D7D0] text-[#111111] text-xs focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-24 text-center space-y-5">
          <p className="font-editorial text-3xl text-[#111111]">No matching garments found</p>
          <p className="text-sm text-[#5C5C56]">
            Try broadening your subcategory or size selection to explore the full collection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="py-3 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-14"
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} navigate={navigate} />
          ))}
        </motion.div>
      )}
    </div>
  );
};
