import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  FileText,
  Plus,
  Download,
  Search,
  Printer,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export const InvoicesManagerPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Generate Invoice Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [docType, setDocType] = useState('invoice');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchInvoices();
    api.get('/orders?limit=100').then((res) => {
      if (res.data?.success) setOrders(res.data.data);
    });
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/invoices?limit=50');
      if (res.data?.success) setInvoices(res.data.data);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    if (!selectedOrderId) {
      setErrorMsg('Please select an order to generate document.');
      return;
    }

    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await api.post('/invoices', {
        orderId: selectedOrderId,
        type: docType,
      });
      if (res.data?.success) {
        setIsModalOpen(false);
        fetchInvoices();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate document');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async (invoice, printMode = false) => {
    try {
      const response = await api.get(`/invoices/${invoice._id}/pdf`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      if (printMode) {
        const win = window.open(url, '_blank');
        if (win) win.addEventListener('load', () => win.print());
        return;
      }
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoice.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download PDF invoice. Please ensure server is running.');
    }
  };

  const filteredInvoices = invoices.filter((inv) =>
    (inv.invoiceNumber + inv.customer?.name).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">GST Invoices, Quotations & Receipts</h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate printable GST compliant PDFs with itemized breakdown, CGST/SGST/IGST tax, and payment status.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedOrderId(orders[0]?._id || '');
            setDocType('invoice');
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Document</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="relative w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice number or client..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
        <div className="text-xs text-slate-400">
          Total Invoices: <span className="font-bold text-white">{filteredInvoices.length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Document #</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Subtotal</th>
                <th className="py-3.5 px-4">Tax (GST)</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4 text-right">PDF Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredInvoices.map((inv) => (
                <tr key={inv._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(inv.createdAt)}</td>
                  <td className="py-3 px-4 uppercase text-[10px] font-bold">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        inv.type === 'invoice'
                          ? 'bg-cyan-500/10 text-cyan-400'
                          : inv.type === 'quotation'
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      {inv.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-white">
                    {inv.customer?.name}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {formatCurrency(inv.subtotal)}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {formatCurrency(inv.taxDetails?.totalTax || 0)}
                  </td>
                  <td className="py-3 px-4 font-black text-white">
                    {formatCurrency(inv.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleDownloadPDF(inv, true)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1"
                      title="Print PDF"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(inv, false)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-all shadow-sm inline-flex items-center gap-1.5"
                      title="Download PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Document Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">Generate Document</h2>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleGenerateInvoice} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Document Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['invoice', 'quotation', 'receipt'].map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setDocType(t)}
                      className={`py-2 rounded-lg font-bold capitalize transition-colors ${
                        docType === t
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Select Order
                </label>
                <select
                  required
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
                >
                  <option value="">-- Choose Order --</option>
                  {orders.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.orderNumber} - {o.customer?.name} ({formatCurrency(o.totalAmount)})
                    </option>
                  ))}
                </select>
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
                  disabled={generating}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
                >
                  {generating ? 'Generating...' : 'Create Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
