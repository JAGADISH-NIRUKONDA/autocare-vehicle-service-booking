import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CreditCard,
  Receipt,
  Download,
  AlertCircle,
  RefreshCw,
  X,
  TrendingUp,
} from 'lucide-react';
import {
  listPayments,
  getReceipt,
  getSpendingAnalytics,
  payBooking,
  formatReceiptText,
} from '../services/paymentService.js';
import { getCustomerProfile } from '../services/customerPortalService.js';
import { formatPrice } from '../services/serviceDetailService.js';

const PAYMENT_BADGE = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unpaid: 'bg-amber-50 text-amber-700 border-amber-200',
  refunded: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function PaymentsAndReviewsPage({ reviewSection = null }) {
  const prefersReduced = useReducedMotion();
  const [payments, setPayments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [savedMethods, setSavedMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paying, setPaying] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [items, stats, prof] = await Promise.all([
        listPayments(),
        getSpendingAnalytics().catch(() => null),
        getCustomerProfile().catch(() => null),
      ]);
      setPayments(items);
      setAnalytics(stats);
      const methods = Array.isArray(prof?.savedPaymentMethods) ? prof.savedPaymentMethods : [];
      setSavedMethods(methods);
      const def = methods.find((m) => m.isDefault) || methods[0];
      if (def?.type) setPaymentMethod(def.type);
    } catch (err) {
      setError(err.message || 'Unable to load payment records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleOpenReceipt = async (bookingId) => {
    setReceiptError('');
    try {
      const data = await getReceipt(bookingId);
      setReceipt(data);
    } catch (err) {
      setReceiptError(err.message || 'Receipt unavailable.');
    }
  };

  const handleDownloadReceipt = (rec) => {
    const content = formatReceiptText(rec);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${rec.receiptNumber || 'autocare-receipt'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!checkoutItem) return;
    setPaying(true);
    setReceiptError('');
    try {
      await payBooking(checkoutItem.bookingId, paymentMethod);
      setCheckoutItem(null);
      await loadPayments();
    } catch (err) {
      setReceiptError(err.message || 'Payment failed.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs font-medium text-slate-500">Customer Dashboard / Billing &amp; Feedback</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
          Payments &amp; Reviews
        </h1>
      </div>

      {receiptError && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 flex justify-between items-center">
          <span>{receiptError}</span>
          <button type="button" onClick={() => setReceiptError('')} aria-label="Dismiss message">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Spending Analytics Summary */}
      {analytics && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
              Spending &amp; Savings Summary
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F4F8FD] p-3.5">
              <p className="text-xs text-slate-500">Total Spent</p>
              <p className="text-xl font-bold text-[#10233F]">{formatPrice(analytics.totalSpent)}</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3.5">
              <p className="text-xs text-emerald-700">Promo Savings</p>
              <p className="text-xl font-bold text-emerald-700">{formatPrice(analytics.totalSaved)}</p>
            </div>
            <div className="rounded-xl bg-[#F4F8FD] p-3.5">
              <p className="text-xs text-slate-500">Completed Services</p>
              <p className="text-xl font-bold text-[#10233F]">{analytics.completedServices}</p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3.5">
              <p className="text-xs text-amber-800">Loyalty Rewards</p>
              <p className="text-xl font-bold text-amber-800">
                {analytics.loyalty?.points || 0} pts ({analytics.loyalty?.tier || 'Silver'})
              </p>
            </div>
          </div>
          {analytics.monthlySpend?.length > 0 && (
            <div className="flex items-end gap-3 h-24 pt-2 border-t border-slate-100">
              {(() => {
                const maxVal = Math.max(1, ...analytics.monthlySpend.map((m) => m.total));
                return analytics.monthlySpend.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold text-[#1769D2]">
                      {formatPrice(m.total)}
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t-md bg-[#1769D2]"
                      style={{ height: `${Math.max(8, Math.round((m.total / maxVal) * 56))}px` }}
                    />
                    <span className="text-[10px] text-slate-500">{m.month}</span>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      )}

      {/* Payment History Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#10233F] inline-flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
            Payment History &amp; Receipts
          </h2>
        </div>

        {loading && (
          <div className="p-6 space-y-3 animate-pulse">
            <div className="h-12 bg-slate-100 rounded-xl" />
            <div className="h-12 bg-slate-100 rounded-xl" />
          </div>
        )}

        {!loading && error && (
          <div className="p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-600">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadPayments}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-[#10233F]"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        )}

        {!loading && !error && payments.length === 0 && (
          <div className="p-10 text-center space-y-2">
            <Receipt className="h-8 w-8 text-slate-300 mx-auto" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#10233F]">No payment records yet</h3>
            <p className="text-xs text-slate-500">
              Payment state and transaction references will appear here once you book a service.
            </p>
          </div>
        )}

        {!loading && !error && payments.length > 0 && (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Service</th>
                    <th className="px-6 py-3 font-semibold">Date</th>
                    <th className="px-6 py-3 font-semibold">Amount</th>
                    <th className="px-6 py-3 font-semibold">State</th>
                    <th className="px-6 py-3 font-semibold">Transaction Ref</th>
                    <th className="px-6 py-3 font-semibold text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => {
                    const badge = PAYMENT_BADGE[p.paymentState] || PAYMENT_BADGE.unpaid;
                    const canViewReceipt = p.paymentState === 'paid' || p.paymentState === 'refunded';
                    return (
                      <tr key={p._id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#10233F]">{p.serviceName}</p>
                          <p className="text-xs text-slate-500">{p.centerName}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{p.scheduledDate}</td>
                        <td className="px-6 py-4 font-semibold text-[#10233F]">
                          {formatPrice(p.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badge}`}>
                            {p.paymentState}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-600">
                          {p.transactionReference || 'Pending payment'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {canViewReceipt ? (
                            <button
                              type="button"
                              onClick={() => handleOpenReceipt(p.bookingId)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                            >
                              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                              View Receipt
                            </button>
                          ) : p.bookingStatus !== 'cancelled' ? (
                            <button
                              type="button"
                              onClick={() => setCheckoutItem(p)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1769D2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1357b0]"
                            >
                              Pay Now
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Cancelled</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {payments.map((p) => {
                const badge = PAYMENT_BADGE[p.paymentState] || PAYMENT_BADGE.unpaid;
                const canViewReceipt = p.paymentState === 'paid' || p.paymentState === 'refunded';
                return (
                  <div key={p._id} className="p-4 space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#10233F]">{p.serviceName}</p>
                        <p className="text-xs text-slate-500">
                          {p.centerName} • {p.scheduledDate}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badge}`}>
                        {p.paymentState}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-[#10233F]">{formatPrice(p.amount)}</span>
                      {canViewReceipt ? (
                        <button
                          type="button"
                          onClick={() => handleOpenReceipt(p.bookingId)}
                          className="text-xs font-semibold text-[#1769D2]"
                        >
                          View Receipt
                        </button>
                      ) : p.bookingStatus !== 'cancelled' ? (
                        <button
                          type="button"
                          onClick={() => setCheckoutItem(p)}
                          className="rounded-lg bg-[#1769D2] px-3 py-1 text-xs font-semibold text-white"
                        >
                          Pay Now
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {reviewSection}

      {/* Payment Checkout Modal */}
      {checkoutItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
          aria-label="Complete payment"
        >
          <form onSubmit={handleCheckoutSubmit} className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-[#10233F]">Complete Payment</h2>
              <button type="button" onClick={() => setCheckoutItem(null)} aria-label="Close payment modal">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="text-sm space-y-1">
              <p className="font-semibold text-[#10233F]">{checkoutItem.serviceName}</p>
              <p className="text-slate-500">{checkoutItem.centerName}</p>
              <p className="text-lg font-bold text-[#1769D2] pt-1">{formatPrice(checkoutItem.amount)}</p>
            </div>
            <div>
              {savedMethods.length > 0 && (
                <div className="mb-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500">Saved Methods</p>
                  <div className="flex flex-wrap gap-1.5">
                    {savedMethods.map((m, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPaymentMethod(m.type)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          paymentMethod === m.type
                            ? 'bg-blue-50 border-[#1769D2] text-[#1769D2]'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        {m.label} ({m.last4OrHandle})
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label htmlFor="pay-method" className="block text-xs font-semibold text-[#10233F] mb-1.5">
                Payment Method
              </label>
              <select
                id="pay-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="card">Credit / Debit Card</option>
                <option value="upi">UPI Instant Pay</option>
                <option value="wallet">AutoCare Wallet</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCheckoutItem(null)}
                className="rounded-xl px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={paying}
                className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0] disabled:opacity-60"
              >
                {paying ? 'Processing...' : `Pay ${formatPrice(checkoutItem.amount)}`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receipt Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt"
        >
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-[#10233F]">Receipt {receipt.receiptNumber}</h2>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                aria-label="Close receipt"
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2.5 flex justify-between">
                <dt className="text-slate-500">Transaction Ref</dt>
                <dd className="font-mono font-semibold text-[#10233F]">{receipt.transactionReference}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-slate-500">Service Center</dt>
                <dd className="font-semibold text-[#10233F]">{receipt.centerName}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-slate-500">Service</dt>
                <dd className="font-semibold text-[#10233F]">{receipt.serviceName}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-bold text-[#1769D2]">{formatPrice(receipt.amount)}</dd>
              </div>
            </dl>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(receipt)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.section>
  );
}
