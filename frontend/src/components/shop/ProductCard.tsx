'use client';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Heart } from 'lucide-react';
import { formatPrice, categoryLabels } from '@/lib/utils';

interface ProductCardProps {
  product: {
    id: string;
    slug?: string;
    name: string;
    price: number;
    originalPrice?: number;
    category: string;
    images: { url: string; alt?: string }[];
    colors: { name: string; hex: string }[];
    featured?: boolean;
    inStock?: boolean;
  };
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const href = `/product/${product.slug || product.id}`;
  const image = product.images?.[0]?.url || 'https://placehold.co/400x500/f9d4d4/8B4367?text=Bob+%26+Blossom';
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group"
    >
      <div className="card">
        {/* Image */}
        <div className="block relative overflow-hidden aspect-[3/4]">
          <Link href={href} className="block">
            <Image
              src={image}
              alt={product.images?.[0]?.alt || product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-108"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            {/* Overlay on hover (visual only, not clickable) */}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>

          {/* Quick add (separate Link, not nested) */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
            <Link href={href} className="btn-primary text-sm py-2.5 px-6 shadow-lg">
              <ShoppingBag size={16} />
              View Details
            </Link>
          </div>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount > 0 && (
              <span className="px-2 py-1 bg-brand-500 text-white text-xs font-bold rounded-lg">
                -{discount}%
              </span>
            )}
            {product.featured && (
              <span className="px-2 py-1 bg-plum-500 text-white text-xs font-medium rounded-lg">
                Featured
              </span>
            )}
            {!product.inStock && (
              <span className="px-2 py-1 bg-gray-800 text-white text-xs font-medium rounded-lg">
                Sold Out
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-brand-50 hover:text-brand-500 text-gray-600">
            <Heart size={16} />
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span className="badge text-[10px] mb-1.5">{categoryLabels[product.category] || product.category}</span>
              <Link href={href}>
                <h3 className="font-display text-lg font-medium text-gray-900 leading-tight hover:text-brand-500 transition-colors line-clamp-2">
                  {product.name}
                </h3>
              </Link>
            </div>
          </div>

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 mb-3">
              {product.colors.slice(0, 5).map((color) => (
                <div
                  key={color.name}
                  title={color.name}
                  className="w-4 h-4 rounded-full border border-gray-200 ring-offset-1 hover:ring-2 hover:ring-brand-400 transition-all cursor-pointer"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-xs text-gray-400">+{product.colors.length - 5}</span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-body font-semibold text-brand-600 text-lg">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="font-body text-gray-400 text-sm line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
