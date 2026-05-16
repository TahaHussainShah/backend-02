'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import { productsApi } from '@/lib/api';
import { categoryLabels } from '@/lib/utils';
import { cn } from '@/lib/utils';

const CATEGORIES = ['mehndi', 'barat', 'party-wear', 'formal', 'casual', 'lehenga-choli'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
];

export default function ShopPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sort, page, limit: 12 };
      if (category) params.category = category;
      const res = await productsApi.getAll(params);
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, sort, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete('page');
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-cream pt-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="section-container py-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <span className="font-accent text-brand-500 text-xl">Browse</span>
            <h1 className="font-display text-4xl font-light text-gray-900">
              {category ? categoryLabels[category] || category : 'All Collections'}
            </h1>
            <p className="font-body text-gray-500 mt-1">{pagination.total} products</p>
          </motion.div>
        </div>
      </div>

      <div className="section-container py-8">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Category pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateParam('category', '')}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium font-body transition-all duration-200',
                !category ? 'bg-brand-500 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-brand-50 hover:text-brand-600 border border-gray-200'
              )}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => updateParam('category', cat)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium font-body transition-all duration-200',
                  category === cat ? 'bg-brand-500 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-brand-50 hover:text-brand-600 border border-gray-200'
                )}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-body text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-300"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Products grid */}
        {loading ? (
          <ProductGridSkeleton count={12} />
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌸</div>
            <h3 className="font-display text-2xl text-gray-600 mb-2">No products found</h3>
            <p className="font-body text-gray-400">Try a different category or filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  params.set('page', String(p));
                  router.push(`/shop?${params.toString()}`);
                }}
                className={cn(
                  'w-10 h-10 rounded-xl text-sm font-body font-medium transition-all duration-200',
                  page === p ? 'bg-brand-500 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-brand-50 border border-gray-200'
                )}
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
