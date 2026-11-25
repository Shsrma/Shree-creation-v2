import React, { useState } from 'react';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/formatters';
import { Search, Package, CheckCircle2, Clock, Truck, AlertCircle, ShieldCheck } from 'lucide-react';

const STATUS_LABELS = {
  enquiry_received: 'Enquiry Received',
  quotation_sent: 'Quotation Sent',
  confirmed: 'Order Confirmed',
  advance_payment_received: 'Advance Payment Received',
  in_production: 'In Production',
  ready_dispatch: 'Ready for Dispatch',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const OrderTrackingPage = () => {
  const { language } = useLanguage();
  const [orderNumber, setOrderNumber] = useState('');
  const [mobileVerification, setMobileVerification] = useState('');
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingData(null);
    setLoading(true);
    try {
      const res = await api.post('/orders/track', {
        orderNumber: orderNumber.trim(),
        mobileVerification: mobileVerification.trim(),
      });
      if (res.data?.success) {
        setTrackingData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to find order with those details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-14 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold">
            <Package className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'ऑर्डर ट्रैकिंग' : 'Live Order Tracking'}</span>
          </div>
          <h1 className="text-3xl font-black text-white">
            {language === 'hi' ? 'अपने ऑर्डर की स्थिति जानें' : 'Track Your Custom Signage Order'}
          </h1>
          <p className="text-xs text-slate-400">
            Enter your Order ID (e.g. ORD-20261125-001) and the last 4 digits of your registered mobile number.
          </p>
        </div>

        <form onSubmit={handleTrack} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs shadow-xl">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Order ID *</label>
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="ORD-YYYYMMDD-001"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Last 4 Digits of Mobile *</label>
              <input
                type="text"
                required
                minLength={4}
                value={mobileVerification}
                onChange={(e) => setMobileVerification(e.target.value)}
                placeholder="e.g. 4444"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-xl text-sm flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Checking...' : 'Track Order'}</span>
          </button>

          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Private contact details are protected and not displayed publicly.</span>
          </p>
        </form>

        {trackingData && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 text-xs shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-slate-400 block">Order ID</span>
                <span className="text-lg font-mono font-black text-amber-400">{trackingData.orderNumber}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block">Order Date</span>
                <span className="font-bold text-white">{formatDate(trackingData.orderDate)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-1">Order Status</span>
                <span className="font-bold text-amber-400 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {STATUS_LABELS[trackingData.orderStatus] || trackingData.orderStatus}
                </span>
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-1">Payment Status</span>
                <span className="font-bold text-emerald-400 uppercase inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {trackingData.paymentStatus}
                </span>
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-1">Last Updated</span>
                <span className="font-bold text-white inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-cyan-400" />
                  {formatDate(trackingData.lastUpdated)}
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 font-bold uppercase tracking-wider block mb-2">
                Ordered Items
              </span>
              <div className="space-y-2">
                {trackingData.products?.map((p, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-white block">{p.productName}</span>
                      {p.specifications && <span className="text-slate-400">{p.specifications}</span>}
                    </div>
                    <span className="font-bold text-amber-400">Qty: {p.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
