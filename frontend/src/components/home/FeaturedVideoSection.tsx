'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function FeaturedVideoSection({ featuredVideoUrl }: { featuredVideoUrl?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  if (!featuredVideoUrl) return null;

  return (
    <section className="relative py-12 md:py-20 overflow-hidden bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden shadow-2xl"
        >
          {/* Video Container */}
          <div className="relative bg-black aspect-video md:aspect-[16/7]">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster="https://placehold.co/1920x1080/1a0a0f/f9d4d4?text=Featured"
            >
              <source src={featuredVideoUrl} type="video/mp4" />
            </video>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {/* Optional: Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="absolute top-6 right-6 px-4 py-2 bg-brand-500 text-white rounded-full text-sm font-semibold"
            >
              Featured Collection
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
