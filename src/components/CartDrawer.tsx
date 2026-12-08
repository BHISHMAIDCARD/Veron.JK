import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  navigate: (path: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ navigate }) => {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cartItems,
    totalItemCount,
    subtotal,
    freeShippingThreshold,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const remainingForFreeShipping = Math.max(freeShippingThreshold - subtotal, 0);
  const shippingProgress = Math.min((subtotal / freeShippingThreshold) * 100, 100);

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCartDrawer}
            className="fixed inset-0 bg-black/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Shopping Bag"
            className="fixed top-0 right-0 bottom-0 w-full max-w-[440px] bg-[#F7F7F5] text-[#111111] flex flex-col border-l border-[#E5E5E0]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E5E5E0] flex items-center justify-between">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-editorial text-2xl font-medium">Shopping Bag</h2>
                <span className="text-xs text-[#5C5C56] tabular-nums">({totalItemCount})</span>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close shopping bag"
                className="h-10 w-10 flex items-center justify-center -mr-2 text-[#111111] hover:opacity-70 transition-opacity cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Free Shipping Indicator */}
            <div className="px-6 py-3.5 bg-white border-b border-[#E5E5E0]">
              <p className="text-xs text-[#5C5C56]">
                {remainingForFreeShipping === 0
                  ? 'Complimentary express shipping unlocked.'
                  : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary express shipping.`}
              </p>
              <div className="mt-2 h-1 w-full bg-[#EAE9E4] overflow-hidden">
                <div
                  className="h-full bg-[#111111] transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${shippingProgress / 100})` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E5E5E0]">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-5">
                  <p className="font-editorial text-2xl text-[#111111]">Your bag is currently empty</p>
                  <p className="text-sm text-[#5C5C56] max-w-xs leading-relaxed">
                    Explore our Autumn / Winter outerwear, monochrome tailoring, and tactile knitwear.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      navigate('/collections');
                    }}
                    className="py-3 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
                  >
                    EXPLORE COLLECTION
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="py-5 flex gap-4">
                    <div className="w-20 h-28 bg-[#ECEAE4] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={item.image}
                        alt={item.productName}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-[#111111] leading-snug">
                            {item.productName}
                          </h3>
                          <span className="text-sm font-medium tabular-nums shrink-0">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#5C5C56]">
                          Size {item.size} · {item.color}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3">
                        <div className="inline-flex items-center border border-[#D8D7D0] bg-white">
                          <button
                            type="button"
                            onClick={() => void updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="h-8 w-8 flex items-center justify-center hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => void updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="h-8 w-8 flex items-center justify-center hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => void removeFromCart(item.id)}
                          aria-label={`Remove ${item.productName}`}
                          className="h-8 px-2 inline-flex items-center gap-1 text-xs text-[#5C5C56] hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            {cartItems.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E5E5E0] space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5C5C56]">Subtotal</span>
                  <span className="text-base font-semibold tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs text-[#5C5C56]">
                  Taxes and promotional privileges calculated at checkout.
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      navigate('/checkout');
                    }}
                    className="w-full py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>PROCEED TO CHECKOUT</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      navigate('/cart');
                    }}
                    className="w-full py-3 px-6 border border-[#111111] text-[#111111] text-xs tracking-[0.14em] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                  >
                    VIEW FULL BAG
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
