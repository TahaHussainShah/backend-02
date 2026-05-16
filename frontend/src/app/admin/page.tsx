'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, Clock } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';

interface DashboardData {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  recentOrders: any[];
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function StatCard({ title, value, icon: Icon, color, href }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-card"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center`}>
          <Icon size={22} className="text-white" />
        </div>
        {href && (
          <Link href={href} className="text-xs text-gray-400 hover:text-brand-500 transition-colors font-body">
            View all →
          </Link>
        )}
      </div>
      <p className="font-body text-gray-500 text-sm mb-1">{title}</p>
      <p className="font-display text-3xl font-medium text-gray-900">{value}</p>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-36 rounded-2xl" />)}
      </div>
      <div className="skeleton h-96 rounded-2xl" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Products" value={data?.totalProducts || 0} icon={Package} color="bg-brand-500" href="/admin/products" />
        <StatCard title="Total Orders" value={data?.totalOrders || 0} icon={ShoppingCart} color="bg-plum-500" href="/admin/orders" />
        <StatCard title="Total Customers" value={data?.totalCustomers || 0} icon={Users} color="bg-blue-500" href="/admin/customers" />
        <StatCard title="Total Revenue" value={formatPrice(data?.totalRevenue || 0)} icon={DollarSign} color="bg-green-500" />
      </div>

      {/* Recent orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-card overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-body font-semibold text-gray-900 flex items-center gap-2">
            <Clock size={18} className="text-brand-500" />
            Recent Orders
          </h2>
          <Link href="/admin/orders" className="text-xs text-brand-500 hover:text-brand-600 font-body">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Order #', 'Customer', 'Amount', 'Status', 'Date'].map((h) => (
                  <th key={h} className="text-left px-6 py-3 font-body text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.recentOrders?.length ? data.recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-body text-sm font-medium text-brand-600">{order.orderNumber}</td>
                  <td className="px-6 py-4 font-body text-sm text-gray-800">{order.customer?.name}</td>
                  <td className="px-6 py-4 font-body text-sm font-semibold text-gray-900">{formatPrice(order.totalAmount)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-body text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="px-6 py-12 text-center font-body text-gray-400">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
