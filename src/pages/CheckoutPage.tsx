import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, Lock, Upload } from 'lucide-react';
import { OrderRecord, PaymentMethod, useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { ResilientImage } from '../components/ResilientImage';

interface CheckoutPageProps {
  navigate: (path: string) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ navigate }) => {
  const {
    user,
    userProfile,
    openAuthModal,
    cartItems,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    promoCode,
    placeOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState(userProfile?.displayName || user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile?.email || user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(userProfile?.defaultAddress || '');
  const [shippingCity, setShippingCity] = useState(userProfile?.defaultCity || '');
  const [shippingPostalCode, setShippingPostalCode] = useState(userProfile?.defaultPostalCode || '');
  const [shippingCountry, setShippingCountry] = useState(userProfile?.defaultCountry || 'United States');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');

  // Demo card display fields (not persisted to Firestore)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Firebase Storage payment proof upload
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (userProfile) {
      if (!customerName && userProfile.displayName) setCustomerName(userProfile.displayName);
      if (!customerEmail && userProfile.email) setCustomerEmail(userProfile.email);
      if (!customerPhone && userProfile.phone) setCustomerPhone(userProfile.phone);
      if (!shippingAddress && userProfile.defaultAddress) setShippingAddress(userProfile.defaultAddress);
      if (!shippingCity && userProfile.defaultCity) setShippingCity(userProfile.defaultCity);
      if (!shippingPostalCode && userProfile.defaultPostalCode) setShippingPostalCode(userProfile.defaultPostalCode);
      if (userProfile.defaultCountry) setShippingCountry(userProfile.defaultCountry);
    }
  }, [
    userProfile,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    shippingCity,
    shippingPostalCode,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!customerEmail.trim().includes('@') || customerEmail.trim().length < 5) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (customerPhone.trim().length < 6) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (
      shippingAddress.trim().length < 5 ||
      shippingCity.trim().length < 2 ||
      shippingPostalCode.trim().length < 3
    ) {
      setFormError('Please complete all required shipping address fields.');
      return;
    }
    if (paymentMethod === 'card' && cardNumber.replace(/\s+/g, '').length < 12) {
      setFormError('Please enter a valid card number or switch to Bank Transfer / Cash on Delivery.');
      return;
    }
    if (receiptFile && !user) {
      setFormError('Please sign in with Google before uploading a payment receipt to Firebase Storage.');
      return;
    }

    setSubmitting(true);
    setUploadPercent(receiptFile ? 0 : null);
    try {
      const order = await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingCity,
        shippingPostalCode,
        shippingCountry,
        paymentMethod,
        paymentReceiptFile: receiptFile,
        onUploadProgress: (pct) => setUploadPercent(pct),
      });
      if (paymentMethod === 'razorpay') {
        navigate(`/payment/razorpay?orderId=${encodeURIComponent(order.id)}`);
        return;
      }
      setConfirmedOrder(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to complete order. Please retry.');
    } finally {
      setSubmitting(false);
      setUploadPercent(null);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="pt-32 pb-28 max-w-2xl mx-auto px-6">
        <div className="bg-white border border-[#E5E5E0] p-8 sm:p-12 space-y-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#2D5F3F]">
              <Check className="w-4 h-4" strokeWidth={1.75} />
              <span>ORDER CONFIRMED — PREPARING SHIPMENT</span>
            </div>
            <h1 className="font-editorial text-4xl font-medium">
              Thank you, {confirmedOrder.customerName.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#5C5C56] leading-relaxed">
              Order{' '}
              <span className="font-medium text-[#111111] tabular-nums">
                {confirmedOrder.orderNumber}
              </span>{' '}
              has been registered with our studio dispatch team. Track live status updates from your client profile.
            </p>
          </div>

          <div className="py-6 border-y border-[#E5E5E0] space-y-3 text-sm">
            <p className="text-xs tracking-[0.12em] text-[#5C5C56]">ITEMS ORDERED</p>
            <ul className="space-y-2">
              {confirmedOrder.itemSummaries.map((line, i) => (
                <li key={i} className="text-[#111111] tabular-nums">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <p className="text-xs tracking-[0.12em] text-[#5C5C56]">SHIPPING DESTINATION</p>
              <p className="text-[#111111]">{confirmedOrder.customerName}</p>
              <p className="text-[#5C5C56]">{confirmedOrder.shippingAddress}</p>
              <p className="text-[#5C5C56]">
                {confirmedOrder.shippingCity}, {confirmedOrder.shippingPostalCode}
              </p>
              <p className="text-[#5C5C56]">{confirmedOrder.shippingCountry}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs tracking-[0.12em] text-[#5C5C56]">PAYMENT SUMMARY</p>
              <p className="text-[#5C5C56]">
                Method:{' '}
                {confirmedOrder.paymentMethod === 'razorpay'
                  ? 'Razorpay Payment Link'
                  : confirmedOrder.paymentMethod === 'cod'
                    ? 'Cash on Delivery'
                    : confirmedOrder.paymentMethod === 'bank_transfer'
                      ? 'Bank Transfer'
                      : 'Card'}
              </p>
              <p className="text-base font-medium tabular-nums text-[#111111]">
                Total: {formatPrice(confirmedOrder.total)}
              </p>
              {confirmedOrder.paymentReceiptUrl && (
                <a
                  href={confirmedOrder.paymentReceiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#2D5F3F] underline underline-offset-4"
                >
                  <span>Receipt uploaded: {confirmedOrder.paymentReceiptName || 'View file'}</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              )}
              {user && (
                <p className="text-xs text-[#2D5F3F]">Saved to your VÉRON Account Order History</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {user && (
              <button
                type="button"
                onClick={() => navigate('/account')}
                className="py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors cursor-pointer"
              >
                TRACK ORDER STATUS
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="py-3.5 px-6 border border-[#111111] text-[#111111] text-xs tracking-[0.14em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="pt-36 pb-28 max-w-md mx-auto px-6 text-center space-y-6">
        <h1 className="font-editorial text-4xl">Your bag is empty</h1>
        <p className="text-sm text-[#5C5C56]">Add at least one garment to proceed to checkout.</p>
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

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-12">
      <div className="pb-8 border-b border-[#E5E5E0] flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium">Checkout</h1>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#5C5C56]">
          <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Encrypted Order Processing</span>
        </span>
      </div>

      {!user && (
        <div className="mt-6 p-4 bg-white border border-[#E5E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#4A4A44]">
            Sign in with Google to save this order to your permanent account history, autofill shipping details, and upload payment proofs.
          </p>
          <button
            type="button"
            onClick={openAuthModal}
            className="py-2 px-4 border border-[#111111] text-xs tracking-[0.12em] hover:bg-[#111111] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            SIGN IN WITH GOOGLE
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-10">
          {formError && (
            <div className="p-4 bg-white border border-[#C74A3B]/50 text-xs text-[#9E2A1C]">
              {formError}
            </div>
          )}

          {/* 01. Contact Details */}
          <section className="space-y-5">
            <h2 className="font-editorial text-2xl font-medium">01. Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-name" className="block text-xs text-[#5C5C56] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Claire Laurent"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs text-[#5C5C56] mb-1.5">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  maxLength={160}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="claire@example.com"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs text-[#5C5C56] mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  maxLength={32}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 212 555 0194"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </section>

          {/* 02. Shipping Address */}
          <section className="space-y-5 pt-6 border-t border-[#E5E5E0]">
            <h2 className="font-editorial text-2xl font-medium">02. Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-address" className="block text-xs text-[#5C5C56] mb-1.5">
                  Street Address & Apartment *
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  maxLength={200}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="142 Mercer Street, Apt 4B"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs text-[#5C5C56] mb-1.5">
                  City *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  maxLength={80}
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder="New York"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="checkout-postal" className="block text-xs text-[#5C5C56] mb-1.5">
                  Postal / ZIP Code *
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  required
                  maxLength={24}
                  value={shippingPostalCode}
                  onChange={(e) => setShippingPostalCode(e.target.value)}
                  placeholder="10012"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="checkout-country" className="block text-xs text-[#5C5C56] mb-1.5">
                  Country *
                </label>
                <select
                  id="checkout-country"
                  value={shippingCountry}
                  onChange={(e) => setShippingCountry(e.target.value)}
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D7D0] text-sm focus:outline-none focus:border-[#111111]"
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
          </section>

          {/* 03. Payment Method & Storage Receipt Upload */}
          <section className="space-y-5 pt-6 border-t border-[#E5E5E0]">
            <h2 className="font-editorial text-2xl font-medium">03. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#111111] bg-white'
                    : 'border-[#D8D7D0] bg-transparent hover:border-[#8E8E86]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#111111]">Razorpay Payment Link</p>
                  <span className="text-[10px] tracking-[0.12em] uppercase text-[#2D5F3F]">
                    Instant
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5C5C56]">UPI, Cards, Netbanking & Wallets</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-[#111111] bg-white'
                    : 'border-[#D8D7D0] bg-transparent hover:border-[#8E8E86]'
                }`}
              >
                <p className="text-sm font-medium text-[#111111]">Direct Card</p>
                <p className="mt-1 text-xs text-[#5C5C56]">Visa, Mastercard, Amex</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('bank_transfer')}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'bank_transfer'
                    ? 'border-[#111111] bg-white'
                    : 'border-[#D8D7D0] bg-transparent hover:border-[#8E8E86]'
                }`}
              >
                <p className="text-sm font-medium text-[#111111]">Bank / UPI Transfer</p>
                <p className="mt-1 text-xs text-[#5C5C56]">Upload payment receipt</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  paymentMethod === 'cod'
                    ? 'border-[#111111] bg-white'
                    : 'border-[#D8D7D0] bg-transparent hover:border-[#8E8E86]'
                }`}
              >
                <p className="text-sm font-medium text-[#111111]">Cash on Delivery</p>
                <p className="mt-1 text-xs text-[#5C5C56]">Pay courier at delivery</p>
              </button>
            </div>

            {paymentMethod === 'razorpay' && (
              <div className="p-6 bg-white border border-[#E5E5E0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs tracking-[0.12em] uppercase text-[#111111] font-medium">
                    Hosted Razorpay Payment Link
                  </p>
                  <span className="text-xs text-[#5C5C56] tabular-nums">
                    {(import.meta.env.VITE_RAZORPAY_PAYMENT_LINK as string | undefined)?.trim() ||
                      'rzp.io/i/veron-checkout'}
                  </span>
                </div>
                <p className="text-xs text-[#4A4A44] leading-relaxed">
                  After placing your order, you will be redirected to the Razorpay payment page to complete your{' '}
                  <span className="font-medium text-[#111111] tabular-nums">{formatPrice(total)}</span>{' '}
                  payment via UPI, Card, Netbanking, or Wallet. Once authorized, you will return automatically to VÉRON with your order marked{' '}
                  <span className="font-medium text-[#111111]">Confirmed</span> and{' '}
                  <span className="font-medium text-[#111111]">Paid</span>.
                </p>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="p-5 bg-white border border-[#E5E5E0] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="card-num" className="block text-xs text-[#5C5C56] mb-1.5">
                    Card Number
                  </label>
                  <input
                    id="card-num"
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm tabular-nums focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label htmlFor="card-exp" className="block text-xs text-[#5C5C56] mb-1.5">
                    Expiration (MM/YY)
                  </label>
                  <input
                    id="card-exp"
                    type="text"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm tabular-nums focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label htmlFor="card-cvc" className="block text-xs text-[#5C5C56] mb-1.5">
                    Security Code
                  </label>
                  <input
                    id="card-cvc"
                    type="text"
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="482"
                    className="w-full h-11 px-3.5 bg-[#F7F7F5] border border-[#D8D7D0] text-sm tabular-nums focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <p className="sm:col-span-2 text-[11px] text-[#5C5C56]">
                  Preview checkout: no real charge will be processed and card details are never stored.
                </p>
              </div>
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="p-6 bg-white border border-[#E5E5E0] space-y-4">
                <div className="text-xs text-[#4A4A44] space-y-1.5">
                  <p className="font-medium text-[#111111]">Studio Wire / Direct Transfer Details</p>
                  <p>Beneficiary: VÉRON Apparel House · Reference: Use your Order Number</p>
                  <p className="tabular-nums">IBAN: FR76 3000 6000 0112 3456 7890 189 · BIC: VERONFRP</p>
                </div>

                <div className="pt-3 border-t border-[#E5E5E0] space-y-2.5">
                  <label
                    htmlFor="checkout-receipt-upload"
                    className="block text-xs tracking-[0.08em] text-[#5C5C56]"
                  >
                    UPLOAD PAYMENT PROOF (IMAGE OR PDF, MAX 5 MB)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="checkout-receipt-upload"
                      className="inline-flex items-center gap-2 py-2.5 px-4 border border-[#111111] text-xs tracking-[0.1em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{receiptFile ? 'CHANGE RECEIPT' : 'CHOOSE FILE'}</span>
                    </label>
                    <input
                      id="checkout-receipt-upload"
                      type="file"
                      accept="image/*,application/pdf"
                      className="sr-only"
                      onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                    />
                    {receiptFile ? (
                      <span className="text-xs text-[#111111] truncate max-w-[260px]">
                        {receiptFile.name} ({Math.round(receiptFile.size / 1024)} KB)
                      </span>
                    ) : (
                      <span className="text-xs text-[#5C5C56]">
                        Optional now — you can also upload from your Account order page later.
                      </span>
                    )}
                  </div>

                  {uploadPercent !== null && (
                    <div className="space-y-1 pt-1">
                      <p className="text-xs text-[#5C5C56] tabular-nums">
                        Uploading receipt to Firebase Storage... {uploadPercent}%
                      </p>
                      <div className="h-1 w-full bg-[#ECEBE6] overflow-hidden">
                        <div
                          className="h-full bg-[#111111] transition-transform duration-150 origin-left"
                          style={{ transform: `scaleX(${uploadPercent / 100})` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="p-5 bg-white border border-[#E5E5E0] text-xs text-[#4A4A44] leading-relaxed">
                Total payable upon delivery:{' '}
                <span className="font-medium text-[#111111] tabular-nums">{formatPrice(total)}</span>.
                Our courier will confirm arrival via the phone number provided above.
              </div>
            )}
          </section>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E5E5E0] p-7 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-editorial text-2xl font-medium">Order Summary</h2>

          <div className="divide-y divide-[#E5E5E0] max-h-[340px] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="py-4 flex gap-4">
                <div className="w-16 h-20 bg-[#ECEAE4] overflow-hidden shrink-0">
                  <ResilientImage
                    src={item.image}
                    alt={item.productName}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#111111] truncate">{item.productName}</p>
                  <p className="mt-1 text-xs text-[#5C5C56]">
                    Size {item.size} · {item.color} · Qty {item.quantity}
                  </p>
                  <p className="mt-1 text-xs font-medium tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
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
              <span className="text-[#5C5C56]">Express Courier</span>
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
            type="submit"
            disabled={submitting}
            className="w-full py-4 px-6 bg-[#111111] text-white text-xs font-medium tracking-[0.14em] hover:bg-[#2A2A2A] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? uploadPercent !== null
                ? `UPLOADING PROOF (${uploadPercent}%)...`
                : paymentMethod === 'razorpay'
                  ? 'REDIRECTING TO RAZORPAY...'
                  : 'CONFIRMING ORDER...'
              : paymentMethod === 'razorpay'
                ? `PLACE ORDER & PAY VIA RAZORPAY — ${formatPrice(total)}`
                : `COMPLETE ORDER — ${formatPrice(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
};
