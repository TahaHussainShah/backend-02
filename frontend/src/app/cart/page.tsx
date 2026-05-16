'use client';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ShoppingBag, ArrowRight, Plus, Minus } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice } = useCartStore();
  const total = totalPrice();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center pt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={40} className="text-brand-400" />
          </div>
          <h2 className="font-display text-3xl text-gray-800 mb-3">Your cart is empty</h2>
          <p className="font-body text-gray-500 mb-8">Explore our beautiful collection and add some magic!</p>
          <Link href="/shop" className="btn-primary">
            Start Shopping <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream pt-24">
      <div className="section-container py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl font-light text-gray-900 mb-8">
            Shopping Cart <span className="text-brand-500">({items.length})</span>
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={`${item.productId}-${item.size}-${item.color.name}`}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  className="bg-white rounded-2xl p-5 shadow-card flex gap-5"
                >
                  {/* Image */}
                  <div className="relative w-24 h-32 flex-shrink-0 rounded-xl overflow-hidden">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="96px" />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-lg font-medium text-gray-900 line-clamp-2">{item.name}</h3>
                    <div className="flex flex-wrap gap-3 mt-2 mb-3">
                      <span className="badge">Size: {item.size}</span>
                      <span className="flex items-center gap-1.5 text-xs font-body text-gray-500">
                        <span className="w-3.5 h-3.5 rounded-full border border-gray-200" style={{ backgroundColor: item.color.hex }} />
                        {item.color.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {/* Quantity */}
                      <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color.name, item.quantity - 1)}
                          className="px-3 py-2 hover:bg-gray-50 text-gray-600 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-4 py-2 font-body font-semibold text-sm border-x border-gray-200">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color.name, item.quantity + 1)}
                          className="px-3 py-2 hover:bg-gray-50 text-gray-600 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      {/* Price & Remove */}
                      <div className="flex items-center gap-4">
                        <span className="font-body font-bold text-brand-600">{formatPrice(item.price * item.quantity)}</span>
                        <button
                          onClick={() => removeItem(item.productId, item.size, item.color.name)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button onClick={clearCart} className="text-sm text-gray-400 hover:text-red-500 transition-colors font-body mt-2">
              Clear all items
            </button>
          </div>

          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-card h-fit sticky top-24"
          >
            <h2 className="font-display text-2xl font-medium text-gray-900 mb-6">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color.name}`} className="flex justify-between text-sm">
                  <span className="font-body text-gray-600 line-clamp-1 flex-1 mr-2">{item.name} ×{item.quantity}</span>
                  <span className="font-body font-medium text-gray-900 flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-body font-semibold text-gray-900 text-lg">Total</span>
                <span className="font-body font-bold text-brand-600 text-2xl">{formatPrice(total)}</span>
              </div>
              <p className="font-body text-xs text-gray-400 mt-1">Shipping calculated at checkout</p>
            </div>
            <Link href="/checkout" className="btn-primary w-full justify-center text-base py-4">
              Proceed to Checkout <ArrowRight size={18} />
            </Link>
            <Link href="/shop" className="btn-ghost w-full justify-center mt-3 text-sm">
              Continue Shopping
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
