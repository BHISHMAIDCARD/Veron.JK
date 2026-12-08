import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface FooterProps {
  navigate: (path: string) => void;
}

type InfoModalType = 'about' | 'contact' | 'privacy' | 'shipping' | null;

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activeInfo, setActiveInfo] = useState<InfoModalType>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().includes('@')) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const infoContent: Record<Exclude<InfoModalType, null>, { title: string; body: string[] }> = {
    about: {
      title: 'About Maison VÉRON',
      body: [
        'Founded between Paris and Stockholm, VÉRON designs architectural wardrobe essentials for men and women grounded in tactile natural fibers—double-faced virgin wool, Grade-A cashmere, and organic cotton poplin.',
        'Every silhouette is developed in small seasonal editions with partner ateliers in Porto, Biella, and Hawick, focusing on clean proportion and enduring construction over seasonal excess.',
      ],
    },
    contact: {
      title: 'Client Concierge',
      body: [
        'Our studio advisors assist with garment measurements, fabric care, and private appointments Monday through Saturday, 09:00–19:00 CET.',
        'Email: concierge@veron-atelier.example · Flagship Studio: 24 Rue des Archives, 75004 Paris · Telephone: +33 1 42 78 00 41',
      ],
    },
    privacy: {
      title: 'Privacy & Data Protection',
      body: [
        'VÉRON protects customer account records, saved wishlists, and order shipping details through encrypted Google Authentication and strict owner-only database isolation.',
        'Your personal details are used solely to fulfill orders and synchronize your shopping bag across sessions. We never sell or share customer data with third-party brokers.',
      ],
    },
    shipping: {
      title: 'Shipping & Returns',
      body: [
        'Complimentary express courier delivery is included on all orders above $250. Standard orders ship for a flat $18 rate within 2–4 business days.',
        'Unworn garments with original tags may be returned or exchanged within 30 days of delivery via prepaid courier pickup.',
      ],
    },
  };

  return (
    <>
      <footer className="bg-[#111111] text-[#F7F7F5] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12 py-16 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-10">
            {/* Brand & Newsletter */}
            <div className="md:col-span-5 space-y-5">
              <p className="font-editorial text-3xl tracking-[0.22em]">VÉRON</p>
              <p className="text-sm text-[#B7B7B0] max-w-sm leading-relaxed">
                Quiet architectural tailoring and seasonal knitwear crafted in limited European editions. Receive private lookbook invitations and capsule releases.
              </p>

              {subscribed ? (
                <p className="text-xs tracking-[0.06em] text-[#D8CBB8] pt-2">
                  Thank you. You are on the Autumn / Winter dispatch list. Use code VERON15 for 15% off your first order.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="pt-2 max-w-sm">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <div className="flex items-center border-b border-white/30 focus-within:border-white transition-colors">
                    <input
                      id="footer-newsletter"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full py-3 bg-transparent text-sm text-white placeholder:text-[#8E8E86] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Subscribe to newsletter"
                      className="h-10 w-10 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Collections */}
            <div className="md:col-span-2 space-y-4">
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">COLLECTIONS</p>
              <ul className="space-y-3 text-sm text-[#D6D6D0]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/women')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Women
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/men')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Men
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/collections')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Shopping Bag
                  </button>
                </li>
              </ul>
            </div>

            {/* House & Legal */}
            <div className="md:col-span-3 space-y-4">
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">CLIENT SERVICES</p>
              <ul className="space-y-3 text-sm text-[#D6D6D0]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfo('about')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    About the House
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfo('contact')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Contact Concierge
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfo('shipping')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Shipping & Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveInfo('privacy')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>

            {/* Social */}
            <div className="md:col-span-2 space-y-4">
              <p className="text-xs tracking-[0.14em] text-[#8E8E86]">FOLLOW</p>
              <ul className="space-y-3 text-sm text-[#D6D6D0]">
                <li>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="https://pinterest.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Pinterest
                  </a>
                </li>
                <li>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Lookbook Films
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E8E86]">
            <p>© {new Date().getFullYear()} VÉRON Apparel House. All rights reserved.</p>
            <p>Paris · Stockholm · Milan</p>
          </div>
        </div>
      </footer>

      {/* Editorial Info Modal for About / Contact / Privacy / Shipping */}
      <AnimatePresence>
        {activeInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveInfo(null)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              role="dialog"
              aria-modal="true"
              className="relative z-10 max-w-lg w-full bg-[#F7F7F5] text-[#111111] border border-[#E5E5E0] p-8 sm:p-10 space-y-5"
            >
              <button
                type="button"
                onClick={() => setActiveInfo(null)}
                aria-label="Close dialog"
                className="absolute top-5 right-5 h-10 w-10 flex items-center justify-center text-[#5C5C56] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <p className="text-xs tracking-[0.16em] text-[#5C5C56]">VÉRON</p>
              <h3 className="font-editorial text-3xl font-medium">{infoContent[activeInfo].title}</h3>
              <div className="space-y-4 text-sm text-[#4A4A44] leading-relaxed">
                {infoContent[activeInfo].body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
