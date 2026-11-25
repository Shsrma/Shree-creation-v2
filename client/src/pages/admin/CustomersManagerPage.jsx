import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate, buildWhatsAppLink } from '../../utils/formatters';
import { Users, Search, Eye, MessageCircle, X } from 'lucide-react';

export const CustomersManagerPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customers?limit=100');
      if (res.data?.success) setCustomers(res.data.data || []);
    } catch (err) {
      console.warn('Customers fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = async (id) => {
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.data?.success) setSelectedCustomer(res.data.data);
    } catch {
      alert('Failed to load customer details');
    }
  };

  const filtered = customers.filter((c) =>
    (c.name + c.mobileNumber + (c.email || '')).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Customers Directory</h1>
        <p className="text-xs text-slate-400 mt-1">
          View all customers, contact details, and linked order histories from MongoDB.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, email..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
        <div className="text-xs text-slate-400">
          Total Customers: <span className="font-bold text-white">{filtered.length}</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Mobile Number</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Added On</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-400">
                    Loading customers...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-500">
                    No customers recorded yet. Customers are added automatically when orders are created.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">{c.name}</td>
                    <td className="py-3 px-4 font-mono text-amber-400">{c.mobileNumber}</td>
                    <td className="py-3 px-4 text-slate-400">{c.email || '—'}</td>
                    <td className="py-3 px-4 font-bold text-white">{c.orders?.length || 0}</td>
                    <td className="py-3 px-4 text-slate-400">{formatDate(c.createdAt)}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <a
                        href={buildWhatsAppLink(c.mobileNumber, `Hello ${c.name}, greeting from Shree Creation!`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 inline-flex"
                        title="WhatsApp Customer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleViewCustomer(c._id)}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white inline-flex"
                        title="View Orders"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 relative shadow-2xl space-y-4 text-xs">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white">{selectedCustomer.name}</h2>
            <p className="text-slate-400">
              Mobile: <span className="text-amber-400 font-mono">{selectedCustomer.mobileNumber}</span>
              {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ''}
            </p>
            <div className="border-t border-slate-800 pt-3">
              <h3 className="font-bold text-white mb-2">Order History ({selectedCustomer.orders?.length || 0})</h3>
              {selectedCustomer.orders?.length > 0 ? (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedCustomer.orders.map((o) => (
                    <div key={o._id} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex justify-between">
                      <div>
                        <span className="font-mono font-bold text-amber-400 block">{o.orderNumber}</span>
                        <span className="text-slate-400">{formatDate(o.createdAt)}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-white block">{formatCurrency(o.totalAmount)}</span>
                        <span className="uppercase text-[10px] text-slate-400">{o.orderStatus?.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No orders linked yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
