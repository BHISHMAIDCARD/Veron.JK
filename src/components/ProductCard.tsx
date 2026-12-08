import React, { useState } from 'react';
import { Check, Heart } from 'lucide-react';
import { ApparelSize, formatPrice, Product } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  navigate: (path: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, navigate }) => {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [recentlyAddedSize, setRecentlyAddedSize] = useState<ApparelSize | null>(null);

  const isSaved = wishlistIds.includes(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const activeColor = product.colors[selectedColorIdx] || product.colors[0];

  const handleQuickAdd = (e: React.MouseEvent, size: ApparelSize) => {
    e.stopPropagation();
    setRecentlyAddedSize(size);
    void addToCart(product, size, activeColor?.name || 'Standard', 1);
    window.setTimeout(() => setRecentlyAddedSize(null), 1200);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void toggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1">
      <div
        onClick={() => navigate(`/product/${product.slug}`)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/product/${product.slug}`);
          }
        }}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECEAE4] cursor-pointer transition-shadow duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:shadow-[0_18px_40px_rgba(17,17,17,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
      >
        {/* Primary Lookbook Photograph */}
        <ResilientImage
          src={primaryImage?.src || ''}
          alt={primaryImage?.alt || product.name}
          fallbackLabel={product.name}
          className={`h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
            secondaryImage ? 'group-hover:opacity-0' : ''
          } ${primaryImage?.position || 'object-top'}`}
        />

        {/* Secondary Detail Frame Reveal on Hover */}
        {secondaryImage && (
          <ResilientImage
            src={secondaryImage.src}
            alt={secondaryImage.alt}
            fallbackLabel={product.name}
            className={`absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${
              secondaryImage.position || 'object-top'
            }`}
          />
        )}

        {/* Quiet Top-Left Tag (Unboxed Typography) */}
        {product.tag && (
          <span className="absolute top-3.5 left-3.5 text-[11px] tracking-[0.12em] text-[#111111] bg-[#F7F7F5]/85 backdrop-blur-sm px-2.5 py-1">
            {product.tag}
          </span>
        )}

        {/* Top-Right Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 h-10 w-10 flex items-center justify-center bg-[#F7F7F5]/85 backdrop-blur-sm text-[#111111] hover:bg-white transition-all duration-200 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-200 ${
              isSaved ? 'fill-[#111111] text-[#111111] scale-110' : 'group-hover:scale-105'
            }`}
            strokeWidth={1.5}
          />
        </button>

        {/* Smooth Quick-Add Size Drawer */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="hidden sm:flex flex-col gap-2.5 absolute inset-x-0 bottom-0 p-3.5 bg-[#F7F7F5]/95 backdrop-blur-md border-t border-[#E5E5E0] translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          <div className="flex items-center justify-between text-[11px] text-[#5C5C56]">
            <span className="tracking-[0.08em]">QUICK ADD</span>
            <span>{activeColor?.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {product.sizes.map((size) => {
              const justAdded = recentlyAddedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => handleQuickAdd(e, size)}
                  className={`flex-1 h-9 text-xs font-medium border transition-colors duration-150 inline-flex items-center justify-center cursor-pointer ${
                    justAdded
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#D8D7D0] bg-white text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111]'
                  }`}
                >
                  {justAdded ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Refined Unboxed Product Metadata */}
      <div className="pt-4 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5C5C56]">
          <span className="truncate">
            {product.subcategory} · {product.material.split(',')[0]}
          </span>
          <span className="text-sm font-medium text-[#111111] tabular-nums shrink-0">
            {formatPrice(product.price)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="text-left text-[15px] font-medium text-[#111111] group-hover:text-[#8C6B4F] transition-colors duration-200 leading-snug cursor-pointer"
        >
          {product.name}
        </button>

        {/* Interactive Color Swatches */}
        <div className="flex items-center gap-2 pt-1.5">
          {product.colors.map((c, idx) => {
            const isSelected = idx === selectedColorIdx;
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Select color ${c.name}`}
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-4 h-4 rounded-full p-[2px] border transition-colors cursor-pointer ${
                  isSelected ? 'border-[#111111]' : 'border-transparent hover:border-[#B7B7B0]'
                }`}
              >
                <span
                  className="block w-full h-full rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            );
          })}
          <span className="ml-1 text-[11px] text-[#5C5C56] truncate">{activeColor?.name}</span>
        </div>
      </div>
    </article>
  );
};
