import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { OrderRecord, useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';

interface PaymentReturnPageProps {
  queryString: string;
  navigate: (path: string) => void;
}

export const PaymentReturnPage: React.FC<PaymentReturnPageProps> = ({ queryString, navigate }) => {
  const { authReady, user, completeRazorpayPayment, getOrderById } = useStore();
  const params = new URLSearchParams(queryString);
  const orderId = params.get('orderId') || '';
  const paymentId = params.get('payment_id') || '';
  const callbackStatus = params.get('status') || '';

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const processReturn = async () => {
      if (!authReady) return;
      setLoading(true);
      setErrorMessage(null);
      try {
        if (callbackStatus === 'paid' && orderId && paymentId) {
          const updated = await completeRazorpayPayment(orderId, paymentId);
          if (active) setOrder(updated);
        } else if (orderId) {
          const existing = await getOrderById(orderId);
          if (active) setOrder(existing);
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to verify payment status right now.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void processReturn();
    return () => {
      active = false;
    };
  }, [authReady, orderId, paymentId, callbackStatus, completeRazorpayPayment, getOrderById]);

  if (loading) {
    return (
      <div className="pt-36 pb-28 max-w-lg mx-auto px-6 text-center space-y-4">
        <p className="text-xs tracking-[0.16em] text-[#5C5C56]">RAZORPAY VERIFICATION</p>
        <h1 className="font-editorial text-4xl">Confirming your payment...</h1>
        <p className="text-sm text-[#5C5C56]">
          Updating your order status to confirmed and recording your payment receipt.
        </p>
      </div>
    );
  }

  if (errorMessage || !order) {
    return (
      <div className="pt-36 pb-28 max-w-lg mx-auto px-6 text-center space-y-6">
        <h1 className="font-editorial text-4xl">Could not verify order</h1>
        <p className="text-sm text-[#5C5C56]">
          {errorMessage || 'We could not locate the order referenced in this payment callback.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/account')}
          className="py-3.5 px-7 bg-[#111111] text-white text-xs tracking-[0.14em] cursor-pointer"
        >
          VIEW MY ORDERS
        </button>
      </div>
    );
  }

  if (callbackStatus === 'cancelled' && order.paymentStatus !== 'paid') {
    return (
      <div className="pt-32 pb-28 max-w-xl mx-auto px-6">
        <div className="bg-white border border-[#E5E5E0] p-8 sm:p-12 space-y-6">
          <p className="text-xs tracking-[0.16em] text-[#9E2A1C]">PAYMENT NOT COMPLETED</p>
          <h1 className="font-editorial text-4xl font-medium">Payment was cancelled</h1>
          <p className="text-sm text-[#5C5C56] leading-relaxed">
            Order{' '}
            <span className="font-medium text-[#111111] tabular-nums">{order.orderNumber}</span>{' '}
            is still saved with status <strong className="text-[#111111]">Processing</strong> and payment status{' '}
            <strong className="text-[#111111]">Pending</strong>. You can complete payment anytime via your Razorpay Payment Link.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/payment/razorpay?orderId=${encodeURIComponent(order.id)}`)}
              className="py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>RETRY RAZORPAY PAYMENT</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="py-3.5 px-6 border border-[#111111] text-[#111111] text-xs tracking-[0.14em] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            >
              GO TO ACCOUNT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-28 max-w-2xl mx-auto px-6">
      <div className="bg-white border border-[#E5E5E0] p-8 sm:p-12 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#2D5F3F]">
            <Check className="w-4 h-4" strokeWidth={1.75} />
            <span>PAYMENT PAID · ORDER CONFIRMED</span>
          </div>
          <h1 className="font-editorial text-4xl font-medium">
            Thank you, {order.customerName.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#5C5C56] leading-relaxed">
            Your Razorpay payment was authorized and Order{' '}
            <span className="font-medium text-[#111111] tabular-nums">{order.orderNumber}</span>{' '}
            is now <strong className="text-[#111111]">Confirmed</strong> with payment status{' '}
            <strong className="text-[#2D5F3F]">Paid</strong>.
          </p>
        </div>

        {/* Status Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-[#F7F7F5] border border-[#E5E5E0] text-xs">
          <div>
            <p className="text-[#5C5C56] tracking-[0.1em]">ORDER STATUS</p>
            <p className="mt-1 text-sm font-medium text-[#111111] capitalize">{order.status}</p>
          </div>
          <div>
            <p className="text-[#5C5C56] tracking-[0.1em]">PAYMENT STATUS</p>
            <p className="mt-1 text-sm font-medium text-[#2D5F3F] capitalize">
              {order.paymentStatus}
            </p>
          </div>
          <div>
            <p className="text-[#5C5C56] tracking-[0.1em]">RAZORPAY ID</p>
            <p className="mt-1 text-sm font-medium text-[#111111] tabular-nums truncate">
              {order.paymentReference || paymentId}
            </p>
          </div>
        </div>

        <div className="py-6 border-y border-[#E5E5E0] space-y-3 text-sm">
          <p className="text-xs tracking-[0.12em] text-[#5C5C56]">ITEMS CONFIRMED</p>
          <ul className="space-y-2">
            {order.itemSummaries.map((line, i) => (
              <li key={i} className="text-[#111111] tabular-nums">
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs tracking-[0.12em] text-[#5C5C56]">SHIPPING DESTINATION</p>
            <p className="text-[#111111]">{order.customerName}</p>
            <p className="text-[#5C5C56]">{order.shippingAddress}</p>
            <p className="text-[#5C5C56]">
              {order.shippingCity}, {order.shippingPostalCode}
            </p>
            <p className="text-[#5C5C56]">{order.shippingCountry}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.12em] text-[#5C5C56]">TOTAL PAID</p>
            <p className="text-2xl font-medium tabular-nums text-[#111111]">
              {formatPrice(order.total)}
            </p>
            <p className="text-xs text-[#5C5C56]">Paid via Razorpay Payment Link</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {user && (
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="py-3.5 px-6 bg-[#111111] text-white text-xs tracking-[0.14em] hover:bg-[#2A2A2A] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>TRACK ORDER IN ACCOUNT</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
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
};
