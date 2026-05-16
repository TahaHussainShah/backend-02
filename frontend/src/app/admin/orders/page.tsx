'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, X, ChevronDown, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });

  const fetchOrders = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const params: any = { page: p, limit: 15 };
      if (filterStatus) params.status = filterStatus;
      const res = await ordersApi.getAll(params);
      setOrders(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, page]);

  useEffect(() => { setPage(1); }, [filterStatus]);
  useEffect(() => { fetchOrders(page); }, [fetchOrders, page]);

  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success('Status updated');
      fetchOrders(page);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((o: any) => ({ ...o, status }));
      }
    } catch {
      toast.error('Update failed');
    }
  };

  const filtered = orders.filter((o) =>
    !search ||
    o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer?.phone?.includes(search)
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="font-body font-bold text-gray-900 text-xl">
          Orders ({pagination.total})
        </h2>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-body w-48 focus:outline-none focus:ring-2 focus:ring-brand-300"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {/* Status filter */}
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-body text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-300"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Order #', 'Customer', 'Phone', 'Items', 'Total', 'Status', 'Date', ''].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-body text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {[1,2,3,4,5,6,7,8].map((j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="skeleton h-4 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.map((order) => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-body text-sm font-bold text-brand-600 whitespace-nowrap">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-4 font-body text-sm font-medium text-gray-900 whitespace-nowrap">
                    {order.customer?.name}
                    <div className="text-xs text-gray-400">{order.customer?.city}</div>
                  </td>
                  <td className="px-5 py-4 font-body text-sm text-gray-600 whitespace-nowrap">
                    {order.customer?.phone}
                  </td>
                  <td className="px-5 py-4 font-body text-sm text-gray-600 whitespace-nowrap">
                    {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-5 py-4 font-body text-sm font-bold text-gray-900 whitespace-nowrap">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`appearance-none pl-2.5 pr-7 py-1.5 rounded-lg text-xs font-bold border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-300 ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                    </div>
                  </td>
                  <td className="px-5 py-4 font-body text-xs text-gray-400 whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString('en-PK', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-2 rounded-lg hover:bg-brand-50 text-gray-400 hover:text-brand-500 transition-colors"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center font-body text-gray-400">
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 px-5 py-4 border-t border-gray-100">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-xl text-sm font-body font-medium transition-all ${
                  page === p ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-brand-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Order detail modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-8"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-body font-bold text-gray-900 text-lg">{selectedOrder.orderNumber}</h3>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize ${STATUS_COLORS[selectedOrder.status]}`}>
                    {selectedOrder.status}
                  </span>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400">
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* Customer info */}
                <div className="bg-gray-50 rounded-2xl p-4">
                  <h4 className="font-body font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wider">Customer</h4>
                  <div className="space-y-1.5">
                    {[
                      ['Name', selectedOrder.customer?.name],
                      ['Email', selectedOrder.customer?.email],
                      ['Phone', selectedOrder.customer?.phone],
                      ['City', selectedOrder.customer?.city],
                      ['Address', selectedOrder.customer?.address],
                      selectedOrder.customer?.postalCode && ['Postal Code', selectedOrder.customer?.postalCode],
                      selectedOrder.customer?.notes && ['Notes', selectedOrder.customer?.notes],
                    ].filter(Boolean).map(([label, value]: any) => (
                      <div key={label} className="flex gap-3">
                        <span className="font-body text-xs text-gray-400 w-20 flex-shrink-0">{label}</span>
                        <span className="font-body text-sm text-gray-800">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order items */}
                <div>
                  <h4 className="font-body font-semibold text-gray-700 text-sm mb-3 uppercase tracking-wider">Items</h4>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="flex-1 min-w-0">
                          <p className="font-body text-sm font-semibold text-gray-900">{item.productName}</p>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {item.size && <span className="badge text-[10px]">Size: {item.size}</span>}
                            {item.color?.name && (
                              <span className="flex items-center gap-1 text-xs font-body text-gray-500">
                                <span className="w-3 h-3 rounded-full border border-gray-200 inline-block" style={{ backgroundColor: item.color.hex }} />
                                {item.color.name}
                              </span>
                            )}
                            <span className="badge text-[10px]">×{item.quantity}</span>
                          </div>
                        </div>
                        <span className="font-body font-bold text-gray-900 text-sm flex-shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-body font-bold text-gray-900">Total</span>
                  <span className="font-body font-bold text-brand-600 text-xl">{formatPrice(selectedOrder.totalAmount)}</span>
                </div>

                {/* Date */}
                <p className="font-body text-xs text-gray-400">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-PK')}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
