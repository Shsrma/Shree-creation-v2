import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, Search, AlertCircle, X, Edit2, Trash2 } from 'lucide-react';

const PAYMENT_METHODS = [
  { value: 'upi', label: 'UPI / QR Code' },
  { value: 'phonepe', label: 'PhonePe' },
  { value: 'google_pay', label: 'Google Pay' },
  { value: 'paytm', label: 'Paytm' },
  { value: 'bank_transfer', label: 'NEFT / RTGS / IMPS' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'other', label: 'Cash / Other' },
];

export const PaymentsManagerPage = () => {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Record / Edit Payment Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [formData, setFormData] = useState({
    order: '',
    customerName: '',
    amount: 0,
    paymentMethod: 'upi',
    transactionId: '',
    referenceId: '',
    status: 'successful',
    adminNotes: '',
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchPayments();
    api.get('/orders?limit=100').then((res) => {
      if (res.data?.success) setOrders(res.data.data);
    });
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments?limit=50');
      if (res.data?.success) setPayments(res.data.data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderSelect = (orderId) => {
    const ord = orders.find((o) => o._id === orderId);
    setFormData((prev) => ({
      ...prev,
      order: orderId,
      customerName: ord?.customer?.name || '',
      amount: ord?.remainingBalance || 0,
    }));
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.order || formData.amount <= 0) {
      setErrorMsg('Please select an order and enter a valid positive payment amount.');
      return;
    }

    try {
      const res = editingPayment
        ? await api.put(`/payments/${editingPayment._id}`, formData)
        : await api.post('/payments', formData);
      if (res.data?.success) {
        setIsModalOpen(false);
        setEditingPayment(null);
        fetchPayments();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save payment');
    }
  };

  const handleOpenEdit = (p) => {
    setEditingPayment(p);
    setFormData({
      order: p.order?._id || p.order || '',
      customerName: p.customerName || '',
      amount: p.amount || 0,
      paymentMethod: p.paymentMethod || 'upi',
      transactionId: p.transactionId || '',
      referenceId: p.referenceId || '',
      status: p.status || 'successful',
      adminNotes: p.adminNotes || '',
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleDeletePayment = async (id) => {
    if (!window.confirm('Delete this payment record and recalculate order balance?')) return;
    try {
      await api.delete(`/payments/${id}`);
      fetchPayments();
    } catch {
      alert('Failed to delete payment');
    }
  };

  const filteredPayments = payments.filter((p) =>
    (p.paymentId + p.customerName + (p.transactionId || '')).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Payment Collections & UPI History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track customer payments via UPI, Google Pay, PhonePe, Paytm, and bank transfer.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingPayment(null);
            setFormData({
              order: orders[0]?._id || '',
              customerName: orders[0]?.customer?.name || '',
              amount: orders[0]?.remainingBalance || 0,
              paymentMethod: 'upi',
              transactionId: '',
              referenceId: '',
              status: 'successful',
              adminNotes: '',
            });
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Payment</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Payment ID, customer or UPI UTR..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
        <div className="text-xs text-slate-400">
          Total Recorded: <span className="font-bold text-white">{filteredPayments.length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Payment ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Transaction / UTR #</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredPayments.map((p) => (
                <tr key={p._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {p.paymentId}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(p.createdAt)}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {p.order?.orderNumber || '—'}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">{p.customerName}</td>
                  <td className="py-3 px-4 font-bold text-emerald-400 text-sm">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="py-3 px-4 uppercase text-[11px] font-semibold text-slate-300">
                    {p.paymentMethod?.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {p.transactionId || p.referenceId || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        p.status === 'successful'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                      title="Edit Payment"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeletePayment(p._id)}
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                      title="Delete Payment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">Record Client Payment</h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Select Order *
                </label>
                <select
                  required
                  value={formData.order}
                  onChange={(e) => handleOrderSelect(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">-- Choose Order --</option>
                  {orders.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.orderNumber} - {o.customer?.name} (Due: {formatCurrency(o.remainingBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Payer / Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Amount Received (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-bold text-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm.value} value={pm.value}>
                        {pm.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  UPI UTR / Bank Transaction Ref ID
                </label>
                <input
                  type="text"
                  value={formData.transactionId}
                  onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                  placeholder="e.g. 403819284910"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Internal Notes
                </label>
                <input
                  type="text"
                  value={formData.adminNotes}
                  onChange={(e) => setFormData({ ...formData, adminNotes: e.target.value })}
                  placeholder="e.g. 50% advance for raw acrylic procurement"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2.5 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
                >
                  Confirm & Update Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
