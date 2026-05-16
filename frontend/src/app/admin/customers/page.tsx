'use client';
import { useState, useEffect } from 'react';
import { Search, Users } from 'lucide-react';
import { customersApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [page, setPage] = useState(1);

  const fetchCustomers = async (p = 1) => {
    setLoading(true);
    try {
      const res = await customersApi.getAll({ page: p, limit: 20 });
      setCustomers(res.data.data);
      setPagination(res.data.pagination);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomers(page); }, [page]);

  const filtered = customers.filter((c) =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="font-body font-bold text-gray-900 text-xl">
          Customers ({pagination.total})
        </h2>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-body w-56 focus:outline-none focus:ring-2 focus:ring-brand-300"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Customer', 'Email', 'Phone', 'Orders', 'Total Spent', 'Joined'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-body text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {[1,2,3,4,5,6].map((j) => (
                      <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map((customer) => (
                <tr key={customer.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {customer.name?.[0]?.toUpperCase() || 'C'}
                      </div>
                      <span className="font-body text-sm font-semibold text-gray-900 whitespace-nowrap">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-body text-sm text-gray-600">{customer.email}</td>
                  <td className="px-5 py-4 font-body text-sm text-gray-600 whitespace-nowrap">{customer.phone || '—'}</td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 bg-brand-50 text-brand-600 rounded-lg text-xs font-bold">
                      {customer.totalOrders || 0}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-body text-sm font-semibold text-gray-900 whitespace-nowrap">
                    {formatPrice(customer.totalSpent || 0)}
                  </td>
                  <td className="px-5 py-4 font-body text-xs text-gray-400 whitespace-nowrap">
                    {new Date(customer.createdAt).toLocaleDateString('en-PK', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users size={32} className="mx-auto text-gray-300 mb-3" />
                    <p className="font-body text-gray-400">No customers yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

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
    </div>
  );
}
