import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, signInWithGoogle, authLoading, authError } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeAuthModal}
            className="fixed inset-0 bg-black/50"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            className="relative z-10 w-full max-w-[440px] bg-[#F7F7F5] border border-[#E5E5E0] p-8 sm:p-10 text-[#111111]"
          >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close sign in dialog"
              className="absolute top-5 right-5 h-10 w-10 flex items-center justify-center text-[#5C5C56] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <p className="font-editorial text-xl tracking-[0.22em]">VÉRON</p>

            {/* Segmented Mode Switch */}
            <div className="mt-6 flex border-b border-[#E5E5E0]">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`pb-3 pr-6 text-xs tracking-[0.12em] transition-colors relative cursor-pointer ${
                  mode === 'signin' ? 'text-[#111111] font-medium' : 'text-[#5C5C56]'
                }`}
              >
                SIGN IN
                {mode === 'signin' && (
                  <span className="absolute left-0 right-6 bottom-0 h-[1.5px] bg-[#111111]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`pb-3 px-6 text-xs tracking-[0.12em] transition-colors relative cursor-pointer ${
                  mode === 'signup' ? 'text-[#111111] font-medium' : 'text-[#5C5C56]'
                }`}
              >
                CREATE ACCOUNT
                {mode === 'signup' && (
                  <span className="absolute left-6 right-6 bottom-0 h-[1.5px] bg-[#111111]" />
                )}
              </button>
            </div>

            <div className="mt-7 space-y-4">
              <h2 id="auth-modal-title" className="font-editorial text-3xl font-medium">
                {mode === 'signin' ? 'Welcome back' : 'Join the Atelier'}
              </h2>
              <p className="text-sm text-[#5C5C56] leading-relaxed">
                {mode === 'signin'
                  ? 'Sign in securely with Google to access your synced shopping bag, saved pieces, and order history.'
                  : 'Create your VÉRON profile in one step with Google to preserve your bag across devices and track shipments.'}
              </p>
            </div>

            {authError && (
              <div className="mt-5 p-3.5 bg-white border border-[#C74A3B]/40 text-xs text-[#9E2A1C]">
                {authError}
              </div>
            )}

            <div className="mt-7 space-y-4">
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void signInWithGoogle()}
                className="w-full py-3.5 px-5 bg-[#111111] text-white text-xs tracking-[0.12em] hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors flex items-center justify-center gap-3 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.48-1.69 4.35-5.27 4.35-3.17 0-5.76-2.62-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.01.77 3.7 1.43l2.52-2.43C16.77 4.13 14.68 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.5s4.01 9.3 8.97 9.3c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.14-1.93z"
                  />
                </svg>
                <span>
                  {authLoading
                    ? 'CONNECTING...'
                    : mode === 'signin'
                      ? 'CONTINUE WITH GOOGLE'
                      : 'CREATE ACCOUNT WITH GOOGLE'}
                </span>
              </button>

              <ul className="pt-4 border-t border-[#E5E5E0] space-y-2 text-xs text-[#5C5C56]">
                <li>· Synchronized shopping bag and saved wishlist across sessions</li>
                <li>· Express checkout with saved order receipts and status tracking</li>
                <li>· Complimentary returns within 30 days on all full-price garments</li>
              </ul>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
