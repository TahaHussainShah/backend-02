'use client';
import { motion } from 'framer-motion';
import { MessageCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function CTASection({ whatsappNumber }: { whatsappNumber?: string }) {
  const waNumber = (whatsappNumber || '+923001234567').replace(/[^0-9]/g, '');

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-500 to-plum-600" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/4 translate-y-1/4" />

      <div className="relative z-10 section-container text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="font-accent text-white/70 text-3xl">Customize Your Order</span>
          <h2 className="font-display text-4xl md:text-6xl font-light text-white mt-3 mb-6 leading-tight">
            Can&apos;t Find Your Perfect Look?
          </h2>
          <p className="font-body text-white/80 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Every outfit is fully customizable — your choice of color, size, design, and embellishments. Chat with us on WhatsApp to create your child&apos;s dream outfit!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={`https://wa.me/${waNumber}?text=Hi! I&apos;d like to customize an outfit for my child.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-10 py-4 bg-white text-brand-600 font-body font-semibold rounded-full transition-all duration-300 hover:bg-brand-50 hover:shadow-xl hover:-translate-y-0.5"
            >
              <MessageCircle size={20} />
              Chat on WhatsApp
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-10 py-4 border-2 border-white/50 text-white font-body font-medium rounded-full transition-all duration-300 hover:bg-white/10 hover:border-white"
            >
              Browse Collection
              <ArrowRight size={18} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
