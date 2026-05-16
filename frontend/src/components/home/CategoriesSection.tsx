'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { categoryLabels, categoryEmojis } from '@/lib/utils';

const CATEGORIES = [
  { key: 'mehndi', color: 'from-green-400 to-emerald-600', bg: 'bg-green-50', text: 'text-green-700' },
  { key: 'barat', color: 'from-red-400 to-rose-600', bg: 'bg-red-50', text: 'text-red-700' },
  { key: 'party-wear', color: 'from-purple-400 to-violet-600', bg: 'bg-purple-50', text: 'text-purple-700' },
  { key: 'formal', color: 'from-blue-400 to-indigo-600', bg: 'bg-blue-50', text: 'text-blue-700' },
  { key: 'lehenga-choli', color: 'from-pink-400 to-brand-600', bg: 'bg-pink-50', text: 'text-pink-700' },
  { key: 'casual', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-700' },
];

export default function CategoriesSection() {
  return (
    <section className="py-20 bg-cream">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="font-accent text-brand-500 text-2xl">Collections</span>
          <h2 className="section-heading mt-2">Shop by Category</h2>
          <p className="font-body text-gray-500 mt-4 max-w-lg mx-auto">
            From vibrant Mehndi looks to royal Barat ensembles — we dress your little royals for every occasion.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
            >
              <Link
                href={`/shop?category=${cat.key}`}
                className={`flex flex-col items-center gap-3 p-6 rounded-2xl ${cat.bg} border border-transparent hover:border-gray-200 hover:shadow-card transition-all duration-300 hover:-translate-y-1 group`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
                  {categoryEmojis[cat.key]}
                </div>
                <span className={`font-body font-semibold text-sm text-center ${cat.text}`}>
                  {categoryLabels[cat.key]}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
