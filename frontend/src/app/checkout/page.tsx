'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageCircle, CheckCircle, ArrowLeft, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { customersApi, ordersApi, settingsApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { buildWhatsAppMessage, openWhatsApp } from '@/lib/whatsapp';
import Link from 'next/link';

interface FormData {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  notes: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCartStore();
  const total = totalPrice();

  const [form, setForm] = useState<FormData>({ name: '', email: '', phone: '', city: '', address: '', postalCode: '', notes: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [lookingUp, setLookingUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('+923001234567');
  const emailTimeout = useRef<NodeJS.Timeout>();

  const fieldRefs: Record<string, React.RefObject<HTMLInputElement | HTMLTextAreaElement>> = {
    name: useRef(null),
    email: useRef(null),
    phone: useRef(null),
    city: useRef(null),
    address: useRef(null),
  };

  useEffect(() => {
    settingsApi.get().then((res) => {
      if (res.data.data?.whatsappNumber) setWhatsappNumber(res.data.data.whatsappNumber);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length === 0 && !orderPlaced) router.replace('/cart');
  }, [items, orderPlaced, router]);

  // Email autofill lookup
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setForm((f) => ({ ...f, email }));
    clearTimeout(emailTimeout.current);
    if (email.includes('@') && email.includes('.')) {
      emailTimeout.current = setTimeout(async () => {
        setLookingUp(true);
        try {
          const res = await customersApi.lookup(email);
          if (res.data.data) {
            const d = res.data.data;
            setForm((f) => ({
              ...f,
              name: d.name || f.name,
              phone: d.phone || f.phone,
              city: d.city || f.city,
              address: d.address || f.address,
              postalCode: d.postalCode || f.postalCode,
            }));
            toast.success('Details auto-filled from previous order! ✨');
          }
        } catch {} finally {
          setLookingUp(false);
        }
      }, 800);
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    const required = ['name', 'email', 'phone', 'city', 'address'];
    required.forEach((field) => {
      if (!form[field as keyof FormData].trim()) {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    });
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Invalid email address';
    if (form.phone && !/^[0-9+\-\s()]{10,15}$/.test(form.phone)) newErrors.phone = 'Invalid phone number';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.keys(newErrors)[0];
      fieldRefs[firstError]?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      // Save order to DB
      const orderData = {
        customer: form,
        items: items.map((item) => ({
          product: item.productId,
          productName: item.name,
          productImage: item.image,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        totalAmount: total,
      };
      await ordersApi.create(orderData);

      // Build and open WhatsApp
      const waUrl = buildWhatsAppMessage(form, items, total, whatsappNumber);
      setOrderPlaced(true);
      clearCart();
      openWhatsApp(waUrl);
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md px-4"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-green-500" />
          </div>
          <h2 className="font-display text-4xl font-medium text-gray-900 mb-3">Order Sent! 🌸</h2>
          <p className="font-body text-gray-600 mb-2">
            Your order has been saved. WhatsApp should have opened with your order details.
          </p>
          <p className="font-body text-gray-500 text-sm mb-8">
            Simply send the message to complete your order. We&apos;ll confirm within 24 hours!
          </p>
          <Link href="/shop" className="btn-primary">Continue Shopping</Link>
        </motion.div>
      </div>
    );
  }

  const inputClass = (field: string) =>
    `input-field ${errors[field] ? 'border-red-400 focus:ring-red-300 focus:border-red-400' : ''}`;

  return (
    <div className="min-h-screen bg-cream pt-24">
      <div className="section-container py-8 max-w-5xl">
        <Link href="/cart" className="flex items-center gap-1 text-gray-500 hover:text-brand-500 transition-colors mb-6 font-body text-sm">
          <ArrowLeft size={16} /> Back to Cart
        </Link>

        <h1 className="font-display text-4xl font-light text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3 space-y-5">
            <div className="bg-white rounded-2xl p-6 shadow-card">
              <h2 className="font-display text-xl font-medium text-gray-900 mb-5">Your Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                  <input
                    ref={fieldRefs.name as React.RefObject<HTMLInputElement>}
                    className={inputClass('name')}
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>

                {/* Email */}
                <div className="relative">
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Email *</label>
                  <input
                    ref={fieldRefs.email as React.RefObject<HTMLInputElement>}
                    className={inputClass('email')}
                    placeholder="your@email.com"
                    type="email"
                    value={form.email}
                    onChange={handleEmailChange}
                  />
                  {lookingUp && <Loader size={14} className="absolute right-3 top-[38px] text-brand-400 animate-spin" />}
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Phone *</label>
                  <input
                    ref={fieldRefs.phone as React.RefObject<HTMLInputElement>}
                    className={inputClass('phone')}
                    placeholder="+92 300 1234567"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                {/* City */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">City *</label>
                  <input
                    ref={fieldRefs.city as React.RefObject<HTMLInputElement>}
                    className={inputClass('city')}
                    placeholder="Lahore, Karachi, Islamabad..."
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Delivery Address *</label>
                  <input
                    ref={fieldRefs.address as React.RefObject<HTMLInputElement>}
                    className={inputClass('address')}
                    placeholder="House/Flat No., Street, Area"
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                </div>

                {/* Postal code */}
                <div>
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Postal Code</label>
                  <input
                    className="input-field"
                    placeholder="54000"
                    value={form.postalCode}
                    onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                  />
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="block font-body text-sm font-medium text-gray-700 mb-1.5">Order Notes (optional)</label>
                  <textarea
                    className="input-field resize-none h-24"
                    placeholder="Color preferences, special requests, customizations..."
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* WhatsApp info */}
            <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex gap-4">
              <MessageCircle size={24} className="text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-body font-semibold text-green-800 text-sm">WhatsApp Order System</p>
                <p className="font-body text-green-700 text-sm mt-1">
                    After clicking &ldquo;Place Order&rdquo;, WhatsApp will open with your complete order details. Simply send the message to confirm!
                </p>
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-card sticky top-24">
              <h2 className="font-display text-xl font-medium text-gray-900 mb-5">Your Order</h2>
              <div className="space-y-4 mb-5">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.size}-${item.color.name}`} className="flex gap-3">
                    <div className="relative w-14 h-18 flex-shrink-0 rounded-lg overflow-hidden">
                      <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-sm font-medium text-gray-900 line-clamp-1">{item.name}</p>
                      <p className="font-body text-xs text-gray-500">{item.size} · {item.color.name} · ×{item.quantity}</p>
                      <p className="font-body text-sm font-semibold text-brand-600">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 mb-5">
                <div className="flex justify-between">
                  <span className="font-body font-bold text-gray-900">Total</span>
                  <span className="font-body font-bold text-brand-600 text-xl">{formatPrice(total)}</span>
                </div>
              </div>
              <motion.button
                onClick={handleSubmit}
                disabled={submitting}
                whileTap={{ scale: 0.97 }}
                className="btn-whatsapp w-full py-4 text-base justify-center"
              >
                {submitting ? (
                  <><Loader size={20} className="animate-spin" /> Processing...</>
                ) : (
                  <><MessageCircle size={20} /> Place Order via WhatsApp</>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
