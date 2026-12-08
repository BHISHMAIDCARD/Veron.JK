import React, { useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, LogOut, Upload } from 'lucide-react';
import { OrderRecord, OrderStatus, useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { AdminStudioPanel } from '../components/AdminStudioPanel';

interface AccountPageProps {
  navigate: (path: string) => void;
}

const TRACKING_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'processing', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

function getStepIndex(status: OrderStatus): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

const CustomerOrderCard: React.FC<{
  order: OrderRecord;
  navigate: (path: string) => void;
}> = ({ order, navigate }) => {
  const { cancelOrder, attachPaymentProof } = useStore();
  const [cancelling, setCancelling] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const activeIdx = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';
  const canPayViaRazorpay =
    order.paymentMethod === 'razorpay' &&
    order.paymentStatus === 'pending' &&
    order.status === 'processing';
  const canUploadProof =
    order.status !== 'delivered' &&
    order.status !== 'cancelled' &&
    order.paymentStatus !== 'paid' &&
    order.paymentStatus !== 'verified';

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelOrder(order.id);
    } finally {
      setCancelling(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadPct(0);
    setUploadError(null);
    try {
      await attachPaymentProof(order.id, file, (pct) => setUploadPct(pct));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload receipt.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white border border-[#E5E5E0] p-6 sm:p-8 space-y-6">
      {/* Top Meta Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5E5E0]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C5C56]">
            <span className="font-medium text-[#111111] tabular-nums">{order.orderNumber}</span>
            <span aria-hidden="true">·</span>
            <span>
              {new Date(order.createdAtMs).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-medium capitalize ${
                isCancelled
                  ? 'text-[#9E2A1C]'
                  : order.status === 'delivered' || order.status === 'confirmed'
                    ? 'text-[#2D5F3F]'
                    : 'text-[#8C6B4F]'
              }`}
            >
              Status: {order.status}
            </span>
          </div>
          {order.trackingNumber && (
            <p className="text-xs text-[#111111] tabular-nums">
              Courier Tracking: <span className="font-medium">{order.trackingNumber}</span>
            </p>
          )}
        </div>

        <div className="sm:text-right">
          <p className="text-xs text-[#5C5C56]">Order Total</p>
          <p className="text-lg font-medium tabular-nums">{formatPrice(order.total)}</p>
        </div>
      </div>

      {/* Visual Order Status Progress Tracker */}
      {isCancelled ? (
        <div className="p-3.5 bg-[#F7F7F5] border border-[#E5E5E0] text-xs text-[#9E2A1C]">
          This order was cancelled and will not be dispatched.
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {TRACKING_STEPS.map((step, idx) => {
            const reached = idx <= activeIdx;
            return (
              <div key={step.key} className="space-y-2">
                <div
                  className={`h-1 w-full transition-colors ${
                    reached ? 'bg-[#111111]' : 'bg-[#E5E5E0]'
                  }`}
                />
                <div className="flex items-center gap-1.5">
                  {reached && <Check className="w-3 h-3 text-[#111111] shrink-0" strokeWidth={2} />}
                  <span
                    className={`text-[11px] sm:text-xs ${
                      reached ? 'text-[#111111] font-medium' : 'text-[#8E8E86]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Items & Shipping */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div className="lg:col-span-7 space-y-2">
          <p className="text-[11px] tracking-[0.12em] text-[#5C5C56]">ITEMS</p>
          <ul className="space-y-1.5 text-sm text-[#111111] tabular-nums">
            {order.itemSummaries.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 space-y-2 text-xs text-[#5C5C56]">
          <p className="text-[11px] tracking-[0.12em]">SHIPPING & PAYMENT</p>
          <p className="text-[#111111]">{order.customerName}</p>
          <p>
            {order.shippingAddress}, {order.shippingCity} {order.shippingPostalCode}, {order.shippingCountry}
          </p>
          <p className="capitalize">
            Payment:{' '}
            {order.paymentMethod === 'razorpay'
              ? 'Razorpay Link'
              : order.paymentMethod.replace('_', ' ')}{' '}
            ·{' '}
            <span
              className={
                order.paymentStatus === 'paid' || order.paymentStatus === 'verified'
                  ? 'text-[#2D5F3F] font-medium'
                  : ''
              }
            >
              {order.paymentStatus}
            </span>
          </p>
          {order.paymentReference && (
            <p className="text-[#111111] tabular-nums">
              Payment ID: <span className="font-medium">{order.paymentReference}</span>
            </p>
          )}
          {order.paymentReceiptUrl && (
            <a
              href={order.paymentReceiptUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#2D5F3F] underline underline-offset-4 pt-1"
            >
              <span>View payment proof ({order.paymentReceiptName || 'Receipt'})</span>
              <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
            </a>
          )}
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-[#9E2A1C]">{uploadError}</p>
      )}

      {/* Order Actions */}
      <div className="pt-4 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {canPayViaRazorpay && (
            <button
              type="button"
              onClick={() => navigate(`/payment/razorpay?orderId=${encodeURIComponent(order.id)}`)}
              className="py-2 px-4 bg-[#111111] text-white text-xs tracking-[0.12em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
            >
              COMPLETE RAZORPAY PAYMENT
            </button>
          )}
          {canUploadProof && (
            <label className="inline-flex items-center gap-2 py-2 px-3.5 border border-[#D8D7D0] text-xs text-[#111111] hover:border-[#111111] transition-colors cursor-pointer">
              <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>
                {uploading
                  ? `Uploading (${uploadPct}%)...`
                  : order.paymentReceiptUrl
                    ? 'Replace Payment Proof'
                    : 'Upload Payment Proof'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="sr-only"
                onChange={(e) => void handleProofUpload(e)}
              />
            </label>
          )}
        </div>

        {order.status === 'processing' && (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => void handleCancel()}
            className="py-2 px-4 border border-[#D8D7D0] text-xs text-[#5C5C56] hover:border-[#9E2A1C] hover:text-[#9E2A1C] transition-colors cursor-pointer"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>
    </div>
  );
};

export const AccountPage: React.FC<AccountPageProps> = ({ navigate }) => {
  const {
    user,
    userProfile,
    isAdmin,
    authReady,
    signInWithGoogle,
    signOutUser,
    updateUserProfile,
    products,
    orders,
    ordersLoading,
    wishlistIds,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'wishlist' | 'admin'>('orders');

  // Editable Profile Form State
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [defaultCity, setDefaultCity] = useState('');
  const [defaultPostalCode, setDefaultPostalCode] = useState('');
  const [defaultCountry, setDefaultCountry] = useState('United States');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setPhone(userProfile.phone);
      setDefaultAddress(userProfile.defaultAddress);
      setDefaultCity(userProfile.defaultCity);
      setDefaultPostalCode(userProfile.defaultPostalCode);
      setDefaultCountry(userProfile.defaultCountry || 'United States');
    }
  }, [userProfile]);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const lifetimeSpend = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  if (!authReady) {
    return (
      <div className="pt-36 pb-28 max-w-xl mx-auto px-6 text-center text-sm text-[#5C5C56]">
        Loading your profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-28 max-w-md mx-auto px-6">
        <div className="bg-white border border-[#E5E5E0] p-10 text-center space-y-6">
          <p className="text-xs tracking-[0.18em] text-[#5C5C56]">VÉRON CLIENT ACCOUNT</p>
          <h1 className="font-editorial text-4xl font-medium">Sign in to your Atelier</h1>
          <p className="text-sm text-[#5C5C56] leading-relaxed">
            Access your synchronized shopping bag, saved wishlist pieces, shipping preferences, and complete order tracking with Google Sign-In.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
          >
            CONTINUE WITH GOOGLE
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile({
        displayName,
        phone,
        defaultAddress,
        defaultCity,
        defaultPostalCode,
        defaultCountry,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
      {/* Client Profile Header & Summary */}
      <div className="pb-10 border-b border-[#E5E5E0] flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div>
          <p className="text-xs tracking-[0.16em] text-[#5C5C56]">
            CLIENT PROFILE{isAdmin ? ' · ATELIER ADMIN' : ''}
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium">
            {userProfile?.displayName || user.displayName || 'VÉRON Member'}
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5C56]">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-8 sm:gap-10">
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#5C5C56]">ORDERS</p>
            <p className="mt-1 text-xl font-medium tabular-nums">{orders.length}</p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#5C5C56]">PURCHASE HISTORY</p>
            <p className="mt-1 text-xl font-medium tabular-nums">{formatPrice(lifetimeSpend)}</p>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.12em] text-[#5C5C56]">SAVED PIECES</p>
            <p className="mt-1 text-xl font-medium tabular-nums">{savedProducts.length}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#D8D7D0] bg-white text-xs tracking-[0.1em] hover:border-[#111111] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>SIGN OUT</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex items-center gap-7 sm:gap-9 border-b border-[#E5E5E0] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-4 text-xs tracking-[0.14em] relative whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'orders' ? 'text-[#111111] font-medium' : 'text-[#5C5C56]'
          }`}
        >
          ORDERS & TRACKING ({orders.length})
          {activeTab === 'orders' && (
            <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#111111]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`pb-4 text-xs tracking-[0.14em] relative whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'profile' ? 'text-[#111111] font-medium' : 'text-[#5C5C56]'
          }`}
        >
          PROFILE & SHIPPING
          {activeTab === 'profile' && (
            <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#111111]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wishlist')}
          className={`pb-4 text-xs tracking-[0.14em] relative whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeTab === 'wishlist' ? 'text-[#111111] font-medium' : 'text-[#5C5C56]'
          }`}
        >
          SAVED PIECES ({savedProducts.length})
          {activeTab === 'wishlist' && (
            <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#111111]" />
          )}
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`pb-4 text-xs tracking-[0.14em] relative whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'admin' ? 'text-[#111111] font-medium' : 'text-[#8C6B4F]'
            }`}
          >
            ATELIER ADMIN STUDIO
            {activeTab === 'admin' && (
              <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#111111]" />
            )}
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="mt-10">
        {activeTab === 'orders' && (
          ordersLoading ? (
            <p className="py-12 text-sm text-[#5C5C56]">Retrieving your orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center max-w-md mx-auto space-y-5">
              <p className="font-editorial text-3xl">No orders placed yet</p>
              <p className="text-sm text-[#5C5C56]">
                Once you complete a checkout, your order receipts and live fulfillment tracker will appear here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
              >
                EXPLORE COLLECTION
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <CustomerOrderCard key={order.id} order={order} navigate={navigate} />
              ))}
            </div>
          )
        )}

        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl bg-white border border-[#E5E5E0] p-8 sm:p-10 space-y-6"
          >
            <div>
              <h2 className="font-editorial text-3xl font-medium">Saved Client Details</h2>
              <p className="mt-1.5 text-sm text-[#5C5C56]">
                Saved shipping preferences automatically pre-fill your checkout form across sessions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="prof-name" className="block text-xs text-[#5C5C56] mb-1.5">
                  Display Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  maxLength={100}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-phone" className="block text-xs text-[#5C5C56] mb-1.5">
                  Contact Phone
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  maxLength={32}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 212 555 0194"
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-addr" className="block text-xs text-[#5C5C56] mb-1.5">
                  Default Street Address
                </label>
                <input
                  id="prof-addr"
                  type="text"
                  maxLength={200}
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                  placeholder="142 Mercer Street, Apt 4B"
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="prof-city" className="block text-xs text-[#5C5C56] mb-1.5">
                  City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  maxLength={80}
                  value={defaultCity}
                  onChange={(e) => setDefaultCity(e.target.value)}
                  placeholder="New York"
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="prof-zip" className="block text-xs text-[#5C5C56] mb-1.5">
                  Postal / ZIP Code
                </label>
                <input
                  id="prof-zip"
                  type="text"
                  maxLength={24}
                  value={defaultPostalCode}
                  onChange={(e) => setDefaultPostalCode(e.target.value)}
                  placeholder="10012"
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="prof-country" className="block text-xs text-[#5C5C56] mb-1.5">
                  Country
                </label>
                <select
                  id="prof-country"
                  value={defaultCountry}
                  onChange={(e) => setDefaultCountry(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="France">France</option>
                  <option value="Germany">Germany</option>
                  <option value="Sweden">Sweden</option>
                  <option value="Canada">Canada</option>
                  <option value="India">India</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="py-3.5 px-8 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {savingProfile ? 'SAVING...' : 'SAVE PROFILE'}
            </button>
          </form>
        )}

        {activeTab === 'wishlist' && (
          savedProducts.length === 0 ? (
            <div className="py-20 text-center max-w-md mx-auto space-y-5">
              <p className="font-editorial text-3xl">No saved pieces yet</p>
              <p className="text-sm text-[#5C5C56]">
                Tap the heart icon on any garment to curate your personal seasonal wardrobe.
              </p>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
              >
                DISCOVER PIECES
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-14">
              {savedProducts.map((product) => (
                <ProductCard key={product.id} product={product} navigate={navigate} />
              ))}
            </div>
          )
        )}

        {activeTab === 'admin' && isAdmin && <AdminStudioPanel />}
      </div>
    </div>
  );
};
