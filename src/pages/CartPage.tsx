import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ResilientImage } from '../components/ResilientImage';

interface CartPageProps {
  navigate: (path: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ navigate }) => {
  const {
    products,
    cartItems,
    totalItemCount,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    freeShippingThreshold,
    promoCode,
    promoLabel,
    applyPromoCode,
    clearPromoCode,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const remainingForFreeShipping = Math.max(freeShippingThreshold - (subtotal - discountAmount), 0);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
      <div className="pb-8 border-b border-[#E5E5E0] flex items-baseline justify-between gap-4">
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium">Shopping Bag</h1>
        <span className="text-xs tracking-[0.12em] text-[#5C5C56] tabular-nums">
          {totalItemCount} {totalItemCount === 1 ? 'ITEM' : 'ITEMS'}
        </span>
      </div>

      {cartItems.length === 0 ? (
        <div className="py-24 text-center max-w-md mx-auto space-y-6">
          <p className="font-editorial text-3xl text-[#111111]">Your shopping bag is empty</p>
          <p className="text-sm text-[#5C5C56] leading-relaxed">
            Discover our Autumn / Winter 2026 tailoring, double-faced wool outerwear, and traceable cashmere knitwear.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/women')}
              className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              SHOP WOMEN
            </button>
            <button
              type="button"
              onClick={() => navigate('/men')}
              className="py-3.5 px-7 border border-[#111111] text-[#111111] text-xs tracking-[0.14em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              SHOP MEN
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Bag Items List */}
          <div className="lg:col-span-8 divide-y divide-[#E5E5E0] border-b border-[#E5E5E0]">
            {cartItems.map((item) => {
              const catalogItem = products.find((p) => p.id === item.productId);
              return (
                <div key={item.id} className="py-7 flex flex-col sm:flex-row gap-6">
                  <button
                    type="button"
                    onClick={() => catalogItem && navigate(`/product/${catalogItem.slug}`)}
                    className="w-28 sm:w-32 aspect-[3/4] bg-[#ECEAE4] overflow-hidden shrink-0 cursor-pointer"
                  >
                    <ResilientImage
                      src={item.image}
                      alt={item.productName}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#5C5C56] capitalize">{item.category}</p>
                        <button
                          type="button"
                          onClick={() => catalogItem && navigate(`/product/${catalogItem.slug}`)}
                          className="mt-1 text-left font-editorial text-2xl font-medium hover:text-[#8C6B4F] transition-colors cursor-pointer"
                        >
                          {item.productName}
                        </button>
                        <p className="mt-2 text-xs text-[#5C5C56]">
                          Size {item.size} · Color {item.color} · Unit {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="text-base font-medium tabular-nums shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[#D8D7D0] bg-white">
                        <button
                          type="button"
                          onClick={() => void updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="h-9 w-9 flex items-center justify-center hover:bg-[#F7F7F5] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="w-10 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void updateCartQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="h-9 w-9 flex items-center justify-center hover:bg-[#F7F7F5] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void removeFromCart(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56] hover:text-[#111111] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-[#E5E5E0] p-7 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-editorial text-2xl font-medium">Order Summary</h2>

            <div className="p-3.5 bg-[#F7F7F5] text-xs text-[#4A4A44]">
              {remainingForFreeShipping === 0
                ? 'Your order qualifies for complimentary express courier delivery.'
                : `Add ${formatPrice(remainingForFreeShipping)} more to unlock complimentary express shipping.`}
            </div>

            {/* Promo Code */}
            <div className="space-y-2.5">
              <label htmlFor="cart-promo-input" className="block text-xs tracking-[0.1em] text-[#5C5C56]">
                PRIVILEGE CODE
              </label>
              {promoCode ? (
                <div className="flex items-center justify-between p-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs">
                  <div>
                    <p className="font-medium text-[#111111]">{promoCode}</p>
                    <p className="text-[#5C5C56]">{promoLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearPromoCode();
                      setPromoFeedback(null);
                    }}
                    className="underline underline-offset-4 text-[#5C5C56] hover:text-[#111111] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Try VERON15"
                    className="flex-1 h-10 px-3 bg-[#F7F7F5] border border-[#D8D7D0] text-xs focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 border border-[#111111] text-xs tracking-[0.1em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    APPLY
                  </button>
                </form>
              )}
              {promoFeedback && (
                <p className={`text-xs ${promoFeedback.ok ? 'text-[#2D5F3F]' : 'text-[#9E2A1C]'}`}>
                  {promoFeedback.message}
                </p>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E5E5E0] text-sm">
              <div className="flex justify-between">
                <span className="text-[#5C5C56]">Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2D5F3F]">
                  <span>Privilege ({promoCode})</span>
                  <span className="tabular-nums">−{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C5C56]">Express Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E5E5E0] flex justify-between text-base font-medium">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 bg-[#111111] text-white text-xs font-medium tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>PROCEED TO CHECKOUT</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="w-full text-center text-xs text-[#5C5C56] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
            >
              Continue shopping
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
