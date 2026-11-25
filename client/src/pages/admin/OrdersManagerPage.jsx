import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  X,
  FileText,
  User,
  History,
} from 'lucide-react';

const STATUS_LIST = [
  'enquiry_received',
  'quotation_sent',
  'confirmed',
  'advance_payment_received',
  'in_production',
  'ready_dispatch',
  'shipped',
  'delivered',
  'cancelled',
];

export const OrdersManagerPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Selected Order & Activity
  const [selectedOrderData, setSelectedOrderData] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Create Order Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    customer: { name: '', mobileNumber: '', email: '' },
    billingAddress: { street: '', city: 'Jaipur', state: 'Rajasthan', pinCode: '' },
    items: [{ productName: '', quantity: 1, unitPrice: 0, specifications: '' }],
    deliveryCharge: 0,
    discount: 0,
    orderStatus: 'confirmed',
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let url = '/orders?limit=50';
      if (statusFilter) url += `&status=${statusFilter}`;
      const res = await api.get(url);
      if (res.data?.success) setOrders(res.data.data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (orderId) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data?.success) {
        setSelectedOrderData(res.data.data);
        setIsDetailOpen(true);
      }
    } catch (err) {
      alert('Failed to load order details');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { orderStatus: newStatus });
      if (res.data?.success) {
        if (selectedOrderData && selectedOrderData.order._id === orderId) {
          handleOpenDetail(orderId);
        }
        fetchOrders();
      }
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { productName: '', quantity: 1, unitPrice: 0, specifications: '' }],
    }));
  };

  const handleRemoveItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...formData.items];
    updated[index][field] = field === 'quantity' || field === 'unitPrice' ? Number(value) : value;
    setFormData((prev) => ({ ...prev, items: updated }));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.customer.name || !formData.customer.mobileNumber) {
      setErrorMsg('Customer name and mobile number are required.');
      return;
    }

    if (formData.items.length === 0 || !formData.items[0].productName) {
      setErrorMsg('At least one item with a valid product name is required.');
      return;
    }

    try {
      const res = await api.post('/orders', formData);
      if (res.data?.success) {
        setIsCreateOpen(false);
        fetchOrders();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create order');
    }
  };

  const filteredOrders = orders.filter((o) =>
    (o.orderNumber + o.customer?.name + o.customer?.mobileNumber).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Order Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track orders, view item specifications, change production status, and manage balances.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              customer: { name: '', mobileNumber: '', email: '' },
              billingAddress: { street: '', city: 'Jaipur', state: 'Rajasthan', pinCode: '' },
              items: [{ productName: '', quantity: 1, unitPrice: 0, specifications: '' }],
              deliveryCharge: 0,
              discount: 0,
              orderStatus: 'confirmed',
            });
            setErrorMsg('');
            setIsCreateOpen(true);
          }}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Order</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number or client..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs"
          >
            <option value="">All Statuses</option>
            {STATUS_LIST.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Paid</th>
                <th className="py-3.5 px-4">Balance</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Production Status</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredOrders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {ord.orderNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(ord.createdAt)}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-white block">{ord.customer?.name}</span>
                    <span className="text-[11px] text-slate-400">{ord.customer?.mobileNumber}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-white">
                    {formatCurrency(ord.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-emerald-400 font-semibold">
                    {formatCurrency(ord.amountPaid)}
                  </td>
                  <td className="py-3 px-4 font-bold text-amber-400">
                    {formatCurrency(ord.remainingBalance)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        ord.paymentStatus === 'paid'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : ord.paymentStatus === 'partial'
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {ord.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      disabled={updatingStatus}
                      className="bg-slate-950 border border-slate-700 text-xs font-semibold rounded-lg px-2 py-1 text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      {STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleOpenDetail(ord._id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {isDetailOpen && selectedOrderData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl my-8 space-y-6">
            <button
              onClick={() => setIsDetailOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-sm font-bold text-amber-400">
                  {selectedOrderData.order?.orderNumber}
                </span>
                <h2 className="text-xl font-bold text-white mt-1">
                  {selectedOrderData.order?.customer?.name}
                </h2>
                <span className="text-xs text-slate-400">
                  Mobile: {selectedOrderData.order?.customer?.mobileNumber}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Total Value</span>
                <span className="text-xl font-black text-amber-400">
                  {formatCurrency(selectedOrderData.order?.totalAmount)}
                </span>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Order Items ({selectedOrderData.order?.items?.length})
              </h3>
              <div className="divide-y divide-slate-800 bg-slate-950 rounded-xl p-3 border border-slate-800 text-xs">
                {selectedOrderData.order?.items?.map((item, idx) => (
                  <div key={idx} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-white block">{item.productName}</span>
                      {item.specifications && (
                        <span className="text-slate-400 text-[11px] block">{item.specifications}</span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-slate-300 font-medium">
                        {item.quantity} x {formatCurrency(item.unitPrice)}
                      </span>
                      <span className="text-white font-bold block">
                        {formatCurrency(item.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Activity Log */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-amber-400" />
                <span>Production Audit Trail</span>
              </h3>
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 text-xs space-y-2 max-h-40 overflow-y-auto">
                {selectedOrderData.activities?.map((act) => (
                  <div key={act._id} className="flex justify-between items-start text-[11px] py-1 border-b border-slate-900">
                    <div>
                      <span className="text-amber-400 font-bold block">{act.action}</span>
                      <span className="text-slate-400">{act.details}</span>
                    </div>
                    <span className="text-slate-500 shrink-0">{formatDate(act.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl my-8">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">Create New Order</h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customer: { ...formData.customer, name: e.target.value },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Customer Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.customer.mobileNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customer: { ...formData.customer, mobileNumber: e.target.value },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              {/* Items Section */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white uppercase tracking-wider">Order Items</span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-amber-400 hover:underline font-bold"
                  >
                    + Add Item
                  </button>
                </div>

                {formData.items.map((item, i) => (
                  <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-slate-400">Item #{i + 1}</span>
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(i)}
                          className="text-rose-400 hover:underline text-[11px]"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Signage Product / Item Name"
                        value={item.productName}
                        onChange={(e) => handleItemChange(i, 'productName', e.target.value)}
                        className="sm:col-span-1 bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(i, 'quantity', e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Unit Price (₹)"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(i, 'unitPrice', e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Delivery Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.deliveryCharge}
                    onChange={(e) => setFormData({ ...formData, deliveryCharge: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="bg-slate-800 text-slate-300 px-4 py-2.5 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
                >
                  Confirm & Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
