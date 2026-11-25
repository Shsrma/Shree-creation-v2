import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate, buildWhatsAppLink } from '../../utils/formatters';
import {
  Inbox,
  Search,
  MessageCircle,
  ArrowRight,
  Eye,
  CheckCircle2,
  FileCheck,
  Clock,
  X,
  AlertCircle,
  Plus,
} from 'lucide-react';

export const EnquiriesManagerPage = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  // Selected enquiry for inspection
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [newNote, setNewNote] = useState('');
  const [quotationAmount, setQuotationAmount] = useState('');
  const [updating, setUpdating] = useState(false);
  const [converting, setConverting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      let url = '/enquiries?limit=50';
      if (statusFilter) url += `&status=${statusFilter}`;
      const res = await api.get(url);
      if (res.data?.success) {
        setEnquiries(res.data.data);
      }
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEnquiry = (enq) => {
    setSelectedEnquiry(enq);
    setQuotationAmount(enq.quotationAmount || '');
    setNewNote('');
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedEnquiry) return;
    setUpdating(true);
    try {
      const res = await api.put(`/enquiries/${selectedEnquiry._id}`, { status: newStatus });
      if (res.data?.success) {
        setSelectedEnquiry(res.data.data);
        fetchEnquiries();
        setSuccessMsg(`Status updated to ${newStatus}`);
      }
    } catch (err) {
      setErrorMsg('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveQuoteAmount = async () => {
    if (!selectedEnquiry) return;
    setUpdating(true);
    try {
      const res = await api.put(`/enquiries/${selectedEnquiry._id}`, {
        quotationAmount: Number(quotationAmount),
        status: selectedEnquiry.status === 'new' ? 'quoted' : selectedEnquiry.status,
      });
      if (res.data?.success) {
        setSelectedEnquiry(res.data.data);
        fetchEnquiries();
        setSuccessMsg('Quotation amount updated!');
      }
    } catch (err) {
      setErrorMsg('Failed to save quote');
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedEnquiry) return;
    try {
      const res = await api.post(`/enquiries/${selectedEnquiry._id}/notes`, { note: newNote });
      if (res.data?.success) {
        setSelectedEnquiry(res.data.data);
        setNewNote('');
      }
    } catch (err) {
      alert('Failed to add note');
    }
  };

  const handleConvertToOrder = async () => {
    if (!selectedEnquiry) return;
    if (!window.confirm(`Convert enquiry ${selectedEnquiry.enquiryNumber} into an official confirmed Order?`)) {
      return;
    }

    setConverting(true);
    setErrorMsg('');
    try {
      const res = await api.post(`/enquiries/${selectedEnquiry._id}/convert-to-order`, {
        unitPrice: selectedEnquiry.quotationAmount || 0,
      });
      if (res.data?.success) {
        setSuccessMsg(`Order successfully created! Order ID: ${res.data.data?.order?.orderNumber}`);
        setSelectedEnquiry(res.data.data.enquiry);
        fetchEnquiries();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to convert to order');
    } finally {
      setConverting(false);
    }
  };

  const filteredEnquiries = enquiries.filter((e) =>
    (e.customerName + e.mobileNumber + (e.enquiryNumber || '')).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Customer Inquiries & Leads</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track inquiries, inspect customer reference designs, submit quotes, and convert to active orders.
          </p>
        </div>

        {/* Filter status pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {['', 'new', 'contacted', 'quoted', 'converted', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-bold capitalize whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {st || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name or phone..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
        <div className="text-xs text-slate-400">
          Total: <span className="font-bold text-white">{filteredEnquiries.length}</span>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Enquiry #</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Dimensions</th>
                <th className="py-3.5 px-4">Quote Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredEnquiries.map((enq) => (
                <tr key={enq._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {enq.enquiryNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(enq.createdAt)}</td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-white block">{enq.customerName}</span>
                    <span className="text-[11px] text-slate-400">{enq.mobileNumber}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {enq.category?.name || 'Custom'}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{enq.dimensions || '—'}</td>
                  <td className="py-3 px-4 font-bold text-white">
                    {enq.quotationAmount ? formatCurrency(enq.quotationAmount) : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        enq.status === 'new'
                          ? 'bg-rose-500/20 text-rose-400 animate-pulse'
                          : enq.status === 'converted'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : enq.status === 'quoted'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {enq.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleSelectEnquiry(enq)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Detail Inspector Drawer / Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl my-8 space-y-6">
            <button
              onClick={() => setSelectedEnquiry(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-amber-400">
                  {selectedEnquiry.enquiryNumber}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-xs text-slate-400">
                  {formatDate(selectedEnquiry.createdAt)}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1">
                {selectedEnquiry.customerName}
              </h2>
              <div className="flex items-center gap-4 mt-2">
                <a
                  href={`tel:${selectedEnquiry.mobileNumber}`}
                  className="text-xs text-slate-300 hover:text-amber-400 underline"
                >
                  📞 {selectedEnquiry.mobileNumber}
                </a>
                <a
                  href={buildWhatsAppLink(
                    selectedEnquiry.mobileNumber,
                    `Hello ${selectedEnquiry.customerName}, regarding your inquiry ${selectedEnquiry.enquiryNumber} for Shree Creation...`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-emerald-400 font-bold hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Specifications Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="grid grid-cols-2 gap-2 text-slate-400">
                <div>Category: <span className="text-white font-medium">{selectedEnquiry.category?.name || 'Custom Work'}</span></div>
                <div>Quantity: <span className="text-white font-medium">{selectedEnquiry.quantity || 1}</span></div>
                <div>Dimensions: <span className="text-white font-medium">{selectedEnquiry.dimensions || '—'}</span></div>
                <div>Material: <span className="text-white font-medium">{selectedEnquiry.material || '—'}</span></div>
              </div>
              {selectedEnquiry.description && (
                <div className="pt-2 border-t border-slate-800 text-slate-300">
                  <span className="text-slate-500 block mb-0.5">Customer Notes / Engraving:</span>
                  {selectedEnquiry.description}
                </div>
              )}
            </div>

            {/* Reference Images */}
            {selectedEnquiry.referenceImages?.length > 0 && (
              <div>
                <span className="text-xs font-bold text-white block mb-2">
                  Customer Uploaded Reference Images ({selectedEnquiry.referenceImages.length})
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {selectedEnquiry.referenceImages.map((img, i) => (
                    <a
                      key={i}
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-950 group relative block"
                    >
                      <img src={img.url} alt="Reference" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] text-white font-bold transition-opacity">
                        View Full
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Quotation & Status Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="block text-slate-400 font-semibold">
                  Quotation Amount (₹)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    value={quotationAmount}
                    onChange={(e) => setQuotationAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-2 text-white"
                  />
                  <button
                    onClick={handleSaveQuoteAmount}
                    disabled={updating}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-2 rounded-lg"
                  >
                    Save
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <label className="block text-slate-400 font-semibold">
                  Update Lead Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['new', 'contacted', 'quoted', 'rejected'].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateStatus(st)}
                      className={`px-2.5 py-1.5 rounded-lg font-bold capitalize ${
                        selectedEnquiry.status === st
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Convert to Order Action */}
            <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row gap-3 justify-between items-center">
              <div>
                {selectedEnquiry.convertedToOrder ? (
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Converted to Order</span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Ready to start fabrication? Convert this lead into an active production order.
                  </span>
                )}
              </div>

              {!selectedEnquiry.convertedToOrder && (
                <button
                  onClick={handleConvertToOrder}
                  disabled={converting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition-all shrink-0"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>{converting ? 'Converting...' : 'Convert to Official Order'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
