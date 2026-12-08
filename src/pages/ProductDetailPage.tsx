import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Heart, Ruler, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ApparelSize, formatPrice } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';

interface ProductDetailPageProps {
  slug: string;
  navigate: (path: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug, navigate }) => {
  const { products, addToCart, wishlistIds, toggleWishlist } = useStore();
  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ApparelSize | null>(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [sizeError, setSizeError] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'care' | 'shipping'>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] || null);
      setSelectedColor(product.colors[0]?.name || 'Standard');
      setSizeError(false);
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter((p) => p.id !== product.id && p.category === product.category);
    const others = products.filter((p) => p.id !== product.id && p.category !== product.category);
    return [...sameCategory, ...others].slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="pt-36 pb-28 max-w-xl mx-auto px-6 text-center space-y-6">
        <p className="text-xs tracking-[0.16em] text-[#5C5C56]">ARCHIVE</p>
        <h1 className="font-editorial text-4xl">Garment not found</h1>
        <p className="text-sm text-[#5C5C56]">
          The piece you are looking for may have moved or sold out.
        </p>
        <button
          type="button"
          onClick={() => navigate('/collections')}
          className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
        >
          EXPLORE COLLECTION
        </button>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const activeImage = product.images[activeImageIdx] || product.images[0];

  const handleAddToBag = async () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    setAdding(true);
    try {
      await addToCart(product, selectedSize, selectedColor || product.colors[0]?.name || 'Standard', 1);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="pt-24 pb-28 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#5C5C56]">
        <button type="button" onClick={() => navigate('/')} className="hover:text-[#111111] cursor-pointer">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/${product.category}`)}
          className="capitalize hover:text-[#111111] cursor-pointer"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#111111] truncate">{product.name}</span>
      </nav>

      {/* Main Split: Sticky Lookbook Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[3/4] w-full bg-[#ECEAE4] overflow-hidden">
            <ResilientImage
              src={activeImage?.src || ''}
              alt={activeImage?.alt || product.name}
              loading="eager"
              className={`w-full h-full object-cover transition-transform duration-500 ${
                activeImage?.position || 'object-top'
              }`}
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View lookbook image ${idx + 1}`}
                  className={`aspect-[3/4] bg-[#ECEAE4] overflow-hidden border transition-colors cursor-pointer ${
                    idx === activeImageIdx ? 'border-[#111111]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ResilientImage
                    src={img.src}
                    alt={img.alt}
                    className={`w-full h-full object-cover ${img.position || 'object-top'}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7">
          <div className="space-y-3 pb-6 border-b border-[#E5E5E0]">
            <div className="flex items-center gap-2 text-xs text-[#5C5C56]">
              <span>{product.collection}</span>
              <span aria-hidden="true">·</span>
              <span>{product.origin}</span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h1 className="font-editorial text-3xl sm:text-4xl font-medium leading-tight">
                {product.name}
              </h1>
              <span className="text-xl font-medium tabular-nums shrink-0 pt-1">
                {formatPrice(product.price)}
              </span>
            </div>

            <p className="text-sm text-[#4A4A44] leading-relaxed pt-1">{product.description}</p>
          </div>

          {/* Color Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.1em] text-[#5C5C56]">COLOR</span>
              <span className="font-medium text-[#111111]">{selectedColor}</span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((color) => {
                const isSelected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-label={`Select color ${color.name}`}
                    className={`h-9 w-9 rounded-full p-1 border transition-colors cursor-pointer ${
                      isSelected ? 'border-[#111111]' : 'border-transparent hover:border-[#B7B7B0]'
                    }`}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-[0.1em] text-[#5C5C56]">SELECT SIZE</span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[#111111] underline underline-offset-4 hover:text-[#8C6B4F] transition-colors cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {(['XS', 'S', 'M', 'L', 'XL'] as ApparelSize[]).map((size) => {
                const available = product.sizes.includes(size);
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!available}
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(false);
                    }}
                    className={`h-11 text-xs font-medium border transition-colors ${
                      !available
                        ? 'border-[#E5E5E0] text-[#B7B7B0] line-through cursor-not-allowed bg-[#F2F1EC]'
                        : isSelected
                          ? 'border-[#111111] bg-[#111111] text-white cursor-pointer'
                          : 'border-[#D8D7D0] bg-white text-[#111111] hover:border-[#111111] cursor-pointer'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {sizeError && (
              <p className="text-xs text-[#9E2A1C]">Please select a size before adding to your bag.</p>
            )}
          </div>

          {/* Primary Purchase Actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              disabled={adding}
              onClick={() => void handleAddToBag()}
              className="flex-1 h-12 px-6 bg-[#111111] text-white text-xs font-medium tracking-[0.14em] hover:bg-[#2A2A2A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {adding ? 'ADDING...' : `ADD TO BAG — ${formatPrice(product.price)}`}
            </button>
            <button
              type="button"
              onClick={() => void toggleWishlist(product.id)}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              className="h-12 w-12 border border-[#111111] bg-white flex items-center justify-center hover:bg-[#F7F7F5] transition-colors shrink-0 cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isSaved ? 'fill-[#111111] text-[#111111]' : 'text-[#111111]'}`}
                strokeWidth={1.5}
              />
            </button>
          </div>

          <p className="text-xs text-[#5C5C56]">
            In stock · Complimentary express shipping on orders over $250 · 30-day returns
          </p>

          {/* Hairline Accordions */}
          <div className="pt-4 border-t border-[#E5E5E0] divide-y divide-[#E5E5E0]">
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'details' ? 'care' : 'details')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.12em] font-medium cursor-pointer"
              >
                <span>GARMENT DETAILS & FIT</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${openAccordion === 'details' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'details' && (
                <div className="pb-5 space-y-2.5 text-sm text-[#4A4A44]">
                  <p className="text-xs text-[#5C5C56]">
                    {product.material} · {product.fit}
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4">
                    {product.details.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'care' ? 'details' : 'care')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.12em] font-medium cursor-pointer"
              >
                <span>COMPOSITION & CARE</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${openAccordion === 'care' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'care' && (
                <div className="pb-5 space-y-2 text-sm text-[#4A4A44]">
                  <p>{product.material}.</p>
                  <ul className="space-y-1.5 list-disc pl-4">
                    {product.care.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'shipping' ? 'details' : 'shipping')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.12em] font-medium cursor-pointer"
              >
                <span>SHIPPING & RETURNS</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${openAccordion === 'shipping' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'shipping' && (
                <div className="pb-5 space-y-2 text-sm text-[#4A4A44] leading-relaxed">
                  <p>
                    Orders dispatched within 24 hours via tracked express courier. Complimentary shipping on orders above $250 ($18 standard rate otherwise).
                  </p>
                  <p>Returns and exchanges accepted within 30 days of delivery in unworn condition.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      <section className="mt-24 pt-16 border-t border-[#E5E5E0]">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.16em] text-[#5C5C56]">COMPLETE THE WARDROBE</p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-medium">
              Companion Pieces
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} navigate={navigate} />
          ))}
        </div>
      </section>

      {/* Mobile Compact Bottom Buy Bar (<= 60px, well under 15% cap) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-md border-t border-[#E5E5E0] px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium truncate">{product.name}</p>
          <p className="text-xs text-[#5C5C56] tabular-nums">
            {formatPrice(product.price)} · Size {selectedSize || 'Select'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleAddToBag()}
          className="h-10 px-5 bg-[#111111] text-white text-xs tracking-[0.12em] whitespace-nowrap shrink-0 cursor-pointer"
        >
          ADD TO BAG
        </button>
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              role="dialog"
              aria-modal="true"
              className="relative z-10 w-full max-w-lg bg-[#F7F7F5] border border-[#E5E5E0] p-8 text-[#111111]"
            >
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="absolute top-5 right-5 h-10 w-10 flex items-center justify-center text-[#5C5C56] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <p className="text-xs tracking-[0.16em] text-[#5C5C56]">MEASUREMENTS (CM)</p>
              <h3 className="mt-2 font-editorial text-3xl font-medium">Atelier Size Guide</h3>
              <p className="mt-2 text-xs text-[#5C5C56]">
                Our outerwear and knitwear are cut with subtle architectural ease for layering.
              </p>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse tabular-nums">
                  <thead>
                    <tr className="border-b border-[#111111] text-[#5C5C56]">
                      <th className="py-2.5 pr-4 font-medium">Size</th>
                      <th className="py-2.5 px-4 font-medium">EU</th>
                      <th className="py-2.5 px-4 font-medium">Chest (cm)</th>
                      <th className="py-2.5 pl-4 font-medium">Waist (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E0]">
                    <tr>
                      <td className="py-2.5 pr-4 font-medium">XS</td>
                      <td className="py-2.5 px-4">34 / 44</td>
                      <td className="py-2.5 px-4">82–86</td>
                      <td className="py-2.5 pl-4">64–68</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium">S</td>
                      <td className="py-2.5 px-4">36 / 46</td>
                      <td className="py-2.5 px-4">87–92</td>
                      <td className="py-2.5 pl-4">69–75</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium">M</td>
                      <td className="py-2.5 px-4">38 / 48</td>
                      <td className="py-2.5 px-4">93–98</td>
                      <td className="py-2.5 pl-4">76–82</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium">L</td>
                      <td className="py-2.5 px-4">40 / 50</td>
                      <td className="py-2.5 px-4">99–104</td>
                      <td className="py-2.5 pl-4">83–89</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium">XL</td>
                      <td className="py-2.5 px-4">42 / 52</td>
                      <td className="py-2.5 px-4">105–112</td>
                      <td className="py-2.5 pl-4">90–97</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
