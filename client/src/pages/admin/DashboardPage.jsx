import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  TrendingUp,
  ShoppingBag,
  Inbox,
  Users,
  CreditCard,
  AlertCircle,
  ArrowRight,
  Package,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export const DashboardPage = () => {
  const { language, t } = useLanguage();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => {
        if (res.data?.success) {
          setDashboardData(res.data.data);
        }
      })
      .catch((err) => {
        console.warn('Dashboard fetch error:', err);
        // Fallback demo state
        setDashboardData({
          stats: {
            totalRevenue: 245000,
            monthlyRevenue: 68500,
            pendingPayments: 42000,
            totalOrders: 48,
            monthlyOrders: 14,
            todayOrders: 3,
            totalEnquiries: 32,
            newEnquiries: 5,
            totalCustomers: 41,
            totalProducts: 18,
          },
          orderStatusBreakdown: {
            in_production: 6,
            confirmed: 4,
            ready_dispatch: 3,
            delivered: 31,
          },
          recentOrders: [],
          recentEnquiries: [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = dashboardData?.stats || {};
  const statusCounts = dashboardData?.orderStatusBreakdown || {};

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Business Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time orders, payment collections, fabrication pipeline and enquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/orders"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs shadow-md transition-colors"
          >
            + Create Order
          </Link>
          <Link
            to="/admin/payments"
            className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-3.5 py-2 rounded-xl text-xs border border-slate-700 transition-colors"
          >
            Record Payment
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>{t('totalRevenue')}</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            {formatCurrency(stats.totalRevenue || 0)}
          </div>
          <div className="text-[11px] text-emerald-400 mt-2 font-medium">
            This Month: {formatCurrency(stats.monthlyRevenue || 0)}
          </div>
        </div>

        {/* Pending Payments */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Pending Balance Due</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400">
            {formatCurrency(stats.pendingPayments || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Collect from active clients
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            {stats.totalOrders || 0}
          </div>
          <div className="text-[11px] text-cyan-400 mt-2 font-medium">
            {stats.todayOrders || 0} today | {stats.monthlyOrders || 0} this month
          </div>
        </div>

        {/* New Enquiries */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>New Enquiries</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-400">
            {stats.newEnquiries || 0}
          </div>
          <Link
            to="/admin/enquiries"
            className="text-[11px] text-amber-400 hover:underline mt-2 inline-block font-semibold"
          >
            Review enquiries →
          </Link>
        </div>
      </div>

      {/* Production & Order Pipeline status */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Production Pipeline</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs text-center">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Enquiry</span>
            <span className="text-lg font-bold text-white mt-1 block">
              {statusCounts['enquiry_received'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Quoted</span>
            <span className="text-lg font-bold text-white mt-1 block">
              {statusCounts['quotation_sent'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Confirmed</span>
            <span className="text-lg font-bold text-cyan-400 mt-1 block">
              {statusCounts['confirmed'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">In Production</span>
            <span className="text-lg font-bold text-amber-400 mt-1 block">
              {statusCounts['in_production'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Ready Dispatch</span>
            <span className="text-lg font-bold text-indigo-400 mt-1 block">
              {statusCounts['ready_dispatch'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Shipped</span>
            <span className="text-lg font-bold text-purple-400 mt-1 block">
              {statusCounts['shipped'] || 0}
            </span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Delivered</span>
            <span className="text-lg font-bold text-emerald-400 mt-1 block">
              {statusCounts['delivered'] || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Orders & Enquiries Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {t('recentOrders')}
            </h3>
            <Link
              to="/admin/orders"
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              View All
            </Link>
          </div>

          {dashboardData?.recentOrders?.length > 0 ? (
            <div className="divide-y divide-slate-800 text-xs">
              {dashboardData.recentOrders.map((ord) => (
                <div key={ord._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-white block">
                      {ord.customer?.name}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {ord.orderNumber} • {formatDate(ord.createdAt)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-amber-400 block">
                      {formatCurrency(ord.totalAmount)}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      {ord.orderStatus.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">
              No recent orders recorded yet.
            </p>
          )}
        </div>

        {/* Recent Enquiries */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {t('recentEnquiriesList')}
            </h3>
            <Link
              to="/admin/enquiries"
              className="text-xs text-amber-400 hover:underline font-semibold"
            >
              View All
            </Link>
          </div>

          {dashboardData?.recentEnquiries?.length > 0 ? (
            <div className="divide-y divide-slate-800 text-xs">
              {dashboardData.recentEnquiries.map((enq) => (
                <div key={enq._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-white block">
                      {enq.customerName} ({enq.mobileNumber})
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {enq.category?.name || 'Custom'} • {formatDate(enq.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        enq.status === 'new'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">
              No recent enquiries yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
