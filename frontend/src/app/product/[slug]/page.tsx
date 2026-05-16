'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, MessageCircle, ChevronLeft, ZoomIn, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import ProductCard from '@/components/shop/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await productsApi.getBySlug(slug);
        setProduct(res.data.data);
        setRelated(res.data.related || []);
        if (res.data.data.colors?.[0]) setSelectedColor(res.data.data.colors[0]);
        if (res.data.data.sizes?.[0]) setSelectedSize(res.data.data.sizes[0]);
      } catch {
        router.push('/shop');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [slug, router]);

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    if (!selectedColor) { toast.error('Please select a color'); return; }
    setAdding(true);
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url || '',
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
    setTimeout(() => setAdding(false), 600);
    toast.success('Added to cart! 🛍️');
  };

  const handleWhatsAppOrder = () => {
    const message = `Hi! I'm interested in *${product?.name}* - Size: ${selectedSize || 'TBD'}, Color: ${selectedColor?.name || 'TBD'}. Price: ${formatPrice(product?.price)}`;
    window.open(`https://wa.me/923001234567?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (loading) return (
    <div className="min-h-screen bg-cream pt-24">
      <div className="section-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="skeleton aspect-[3/4] rounded-2xl" />
          <div className="space-y-4 pt-4">
            {[80, 60, 40, 100, 60].map((w, i) => (
              <div key={i} className={`skeleton h-6 rounded-lg`} style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const images = product.images?.length ? product.images : [{ url: 'https://placehold.co/600x800/f9d4d4/8B4367?text=Bob+%26+Blossom' }];
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-cream pt-20">
      <div className="section-container py-8">
        {/* Breadcrumb */}
        <button onClick={() => router.back()} className="flex items-center gap-1 text-gray-500 hover:text-brand-500 transition-colors mb-6 font-body text-sm">
          <ChevronLeft size={16} /> Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Left — Images */}
          <div>
            {/* Main image */}
            <motion.div
              key={activeImage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-white shadow-card mb-4 group"
            >
              <Image
                src={images[activeImage]?.url}
                alt={images[activeImage]?.alt || product.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn size={18} />
              </div>
              {discount > 0 && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-brand-500 text-white text-sm font-bold rounded-xl">
                  -{discount}% OFF
                </div>
              )}
            </motion.div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden border-2 transition-all duration-200 ${activeImage === i ? 'border-brand-500 shadow-brand' : 'border-transparent hover:border-gray-300'}`}
                  >
                    <Image src={img.url} alt={img.alt || ''} fill className="object-cover" sizes="80px" />
                  </button>
                ))}
                {product.video?.url && (
                  <button className="relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden border-2 border-plum-300 bg-plum-50 flex items-center justify-center">
                    <Play size={24} className="text-plum-500" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right — Details */}
          <div className="flex flex-col gap-6">
            <div>
              <span className="badge mb-2">{product.category}</span>
              <h1 className="font-display text-4xl font-medium text-gray-900 leading-tight">{product.name}</h1>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3">
              <span className="font-body text-3xl font-bold text-brand-600">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <span className="font-body text-gray-400 text-xl line-through">{formatPrice(product.originalPrice)}</span>
              )}
              {discount > 0 && <span className="px-2 py-1 bg-green-100 text-green-700 text-sm font-bold rounded-lg">Save {discount}%</span>}
            </div>

            {/* Description */}
            <p className="font-body text-gray-600 leading-relaxed">{product.description}</p>

            {/* Color */}
            {product.colors?.length > 0 && (
              <div>
                <p className="font-body font-semibold text-gray-800 mb-3">
                  Color: <span className="font-normal text-brand-600">{selectedColor?.name}</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color: any) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color)}
                      title={color.name}
                      className={`w-10 h-10 rounded-full border-4 transition-all duration-200 ${selectedColor?.name === color.name ? 'border-brand-500 scale-110 shadow-brand' : 'border-white shadow-md hover:border-gray-300'}`}
                      style={{ backgroundColor: color.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="font-body font-semibold text-gray-800 mb-3">
                  Size: <span className="font-normal text-brand-600">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size: string) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl text-sm font-body font-medium transition-all duration-200 border ${selectedSize === size ? 'bg-brand-500 text-white border-brand-500 shadow-sm' : 'bg-white text-gray-700 border-gray-200 hover:border-brand-300 hover:text-brand-600'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="font-body font-semibold text-gray-800 mb-3">Quantity</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 text-gray-600 hover:bg-gray-50 font-bold text-xl transition-colors">−</button>
                  <span className="px-5 py-3 font-body font-semibold text-gray-900 border-x border-gray-200">{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-3 text-gray-600 hover:bg-gray-50 font-bold text-xl transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <motion.button
                onClick={handleAddToCart}
                disabled={adding}
                whileTap={{ scale: 0.97 }}
                className="btn-primary flex-1 py-4 text-base"
              >
                <ShoppingBag size={20} />
                {adding ? 'Added! ✓' : 'Add to Cart'}
              </motion.button>
              <button onClick={handleWhatsAppOrder} className="btn-whatsapp flex-1 py-4 text-base">
                <MessageCircle size={20} />
                Order via WhatsApp
              </button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-100">
              {['✨ Premium Quality', '📦 Fast Delivery', '🎨 Customizable', '💬 WhatsApp Support'].map((badge) => (
                <span key={badge} className="font-body text-xs text-gray-500">{badge}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h2 className="section-heading mb-8">You Might Also Love</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
