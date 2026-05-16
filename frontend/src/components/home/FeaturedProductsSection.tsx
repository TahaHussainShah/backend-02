'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ProductCard from '@/components/shop/ProductCard';

interface FeaturedProductsSectionProps {
  products: any[];
}

export default function FeaturedProductsSection({ products }: FeaturedProductsSectionProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4"
        >
          <div>
            <span className="font-accent text-brand-500 text-2xl">Handpicked for You</span>
            <h2 className="section-heading mt-2">Featured Collection</h2>
          </div>
          <Link href="/shop" className="btn-ghost text-brand-500 font-semibold flex-shrink-0">
            View All
            <ArrowRight size={16} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
