import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, ExternalLink, Landmark, Lock, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { OrderRecord, useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';

interface RazorpayPaymentPageProps {
  queryString: string;
  navigate: (path: string) => void;
}

type RazorpayRail = 'upi' | 'card' | 'netbanking' | 'wallet';

export const RazorpayPaymentPage: React.FC<RazorpayPaymentPageProps> = ({ queryString, navigate }) => {
  const { authReady, getOrderById } = useStore();
  const params = new URLSearchParams(queryString);
  const orderId = params.get('orderId') || '';

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRail, setSelectedRail] = useState<RazorpayRail>('upi');
  const [upiId, setUpiId] = useState('client@okaxis');
  const [processing, setProcessing] = useState(false);

  const externalRazorpayLink = (import.meta.env.VITE_RAZORPAY_PAYMENT_LINK || '').trim();

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!authReady) return;
      setLoading(true);
      try {
        const found = await getOrderById(orderId);
        if (active) setOrder(found);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [authReady, orderId, getOrderById]);

  const handleSimulateSuccess = () => {
    if (!order || processing) return;
    setProcessing(true);
    const paymentId = `pay_Rzp${Date.now().toString(36).toUpperCase()}${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    window.setTimeout(() => {
      const returnParams = new URLSearchParams({
        orderId: order.id,
        payment_id: paymentId,
        status: 'paid',
      });
      navigate(`/payment/return?${returnParams.toString()}`);
    }, 1150);
  };

  const handleCancel = () => {
    if (!order) {
      navigate('/account');
      return;
    }
    const returnParams = new URLSearchParams({
      orderId: order.id,
      status: 'cancelled',
    });
    navigate(`/payment/return?${returnParams.toString()}`);
  };

  if (loading) {
    return (
      <div className="pt-36 pb-28 max-w-md mx-auto px-6 text-center text-sm text-[#5C5C56]">
        Connecting to Razorpay Payment Link...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="pt-36 pb-28 max-w-md mx-auto px-6 text-center space-y-6">
        <h1 className="font-editorial text-4xl">Payment link expired or unavailable</h1>
        <p className="text-sm text-[#5C5C56]">
          We could not locate the order associated with this payment link.
        </p>
        <button
          type="button"
          onClick={() => navigate('/account')}
          className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
        >
          GO TO ORDERS
        </button>
      </div>
    );
  }

  const paymentLinkId = `plink_${order.orderNumber.replace(/[^A-Z0-9]/g, '')}`;

  return (
    <div className="min-h-screen bg-[#F2F4F8] pt-24 pb-20 px-4 sm:px-6 text-[#111111]">
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex items-center gap-2 text-xs text-[#4A5568] hover:text-[#111111] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Cancel and return to VÉRON</span>
        </button>

        <div className="bg-white border border-[#DCE1EA] shadow-[0_14px_40px_rgba(15,23,42,0.06)] overflow-hidden">
          {/* Razorpay Hosted Payment Link Header */}
          <div className="bg-[#0B1936] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 text-xs text-[#9BB6E8]">
                <ShieldCheck className="w-4 h-4 text-[#4B8BFF]" strokeWidth={1.75} />
                <span>Razorpay Hosted Payment Link</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{paymentLinkId}</span>
              </div>
              <h1 className="font-editorial text-3xl font-normal tracking-wide">
                VÉRON Apparel House
              </h1>
              <p className="text-xs text-white/75 tabular-nums">
                Order {order.orderNumber} · {order.itemCount}{' '}
                {order.itemCount === 1 ? 'garment' : 'garments'}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-[#9BB6E8]">Amount Payable</p>
              <p className="text-3xl font-semibold tabular-nums tracking-tight">
                {formatPrice(order.total)}
              </p>
            </div>
          </div>

          {/* Body Split */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left: Payment Instruments */}
            <div className="md:col-span-7 p-6 sm:p-8 space-y-6 border-b md:border-b-0 md:border-r border-[#E5E9F0]">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-[0.08em] text-[#4A5568]">
                  SELECT PAYMENT METHOD
                </p>
                <p className="text-xs text-[#64748B]">
                  Choose an option below to authorize your payment and return automatically to VÉRON.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'upi' as const, label: 'UPI / QR', icon: Smartphone },
                  { id: 'card' as const, label: 'Card', icon: CreditCard },
                  { id: 'netbanking' as const, label: 'Netbanking', icon: Landmark },
                  { id: 'wallet' as const, label: 'Wallets', icon: Wallet },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedRail === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRail(opt.id)}
                      className={`p-3.5 text-left border transition-colors flex items-center gap-2.5 cursor-pointer ${
                        active
                          ? 'border-[#1E62FF] bg-[#F5F8FF] text-[#0B1936] font-medium'
                          : 'border-[#DCE1EA] bg-white text-[#4A5568] hover:border-[#94A3B8]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#1E62FF]" strokeWidth={1.6} />
                      <span className="text-xs">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {selectedRail === 'upi' && (
                <div className="space-y-2.5">
                  <label htmlFor="rzp-upi" className="block text-xs text-[#4A5568]">
                    UPI ID / VPA
                  </label>
                  <input
                    id="rzp-upi"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okaxis"
                    className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#1E62FF]"
                  />
                </div>
              )}

              {selectedRail === 'card' && (
                <div className="p-4 bg-[#F8FAFC] border border-[#DCE1EA] text-xs text-[#4A5568] space-y-1">
                  <p className="font-medium text-[#0B1936]">Test Card Pre-Configured</p>
                  <p className="tabular-nums">Visa ·••• 4242 · Exp 12/29 · Instant 3DS Simulation</p>
                </div>
              )}

              {selectedRail === 'netbanking' && (
                <div className="p-4 bg-[#F8FAFC] border border-[#DCE1EA] text-xs text-[#4A5568] space-y-1">
                  <p className="font-medium text-[#0B1936]">Instant Netbanking Sandbox</p>
                  <p>HDFC · ICICI · SBI · Axis — instant confirmation callback enabled.</p>
                </div>
              )}

              {selectedRail === 'wallet' && (
                <div className="p-4 bg-[#F8FAFC] border border-[#DCE1EA] text-xs text-[#4A5568] space-y-1">
                  <p className="font-medium text-[#0B1936]">Supported Wallets</p>
                  <p>Amazon Pay · PhonePe · Mobikwik — instant settlement simulation.</p>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleSimulateSuccess}
                  className="w-full h-12 px-6 bg-[#1E62FF] text-white text-xs font-medium tracking-[0.12em] hover:bg-[#1550D6] disabled:opacity-65 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>
                    {processing
                      ? 'AUTHORIZING PAYMENT & REDIRECTING...'
                      : `PAY ${formatPrice(order.total)} NOW`}
                  </span>
                </button>

                {externalRazorpayLink && (
                  <a
                    href={`${externalRazorpayLink}${externalRazorpayLink.includes('?') ? '&' : '?'}reference_id=${encodeURIComponent(order.orderNumber)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-11 px-4 border border-[#CBD5E1] text-[#0B1936] text-xs tracking-[0.08em] hover:border-[#0B1936] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>OPEN EXTERNAL RAZORPAY LINK</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#64748B]">
                  <Lock className="w-3 h-3" strokeWidth={1.5} />
                  <span>
                    Simulated Razorpay Payment Link — redirects automatically back to VÉRON upon completion.
                  </span>
                </p>
              </div>
            </div>

            {/* Right: Customer & Order Summary */}
            <div className="md:col-span-5 p-6 sm:p-8 bg-[#FAFBFD] space-y-5">
              <div>
                <p className="text-[11px] tracking-[0.12em] text-[#64748B]">PAYING AS</p>
                <p className="mt-1.5 text-sm font-medium text-[#0B1936]">{order.customerName}</p>
                <p className="text-xs text-[#4A5568]">{order.customerEmail}</p>
                <p className="text-xs text-[#4A5568] tabular-nums">{order.customerPhone}</p>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0] space-y-2">
                <p className="text-[11px] tracking-[0.12em] text-[#64748B]">ORDER ITEMS</p>
                <ul className="space-y-1.5 text-xs text-[#0B1936] tabular-nums">
                  {order.itemSummaries.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E5E9F0] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#4A5568]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Discount</span>
                    <span className="tabular-nums">−{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#4A5568]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {order.shippingFee === 0 ? 'Complimentary' : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E5E9F0] flex justify-between text-sm font-semibold text-[#0B1936]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
