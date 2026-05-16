'use client';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Ayesha Malik',
    city: 'Lahore',
    rating: 5,
    text: 'Absolutely stunning Barat dress for my daughter! The embroidery is exquisite and the quality exceeded my expectations. Will definitely order again!',
    avatar: 'AM',
    color: 'from-pink-400 to-brand-500',
  },
  {
    name: 'Fatima Rizvi',
    city: 'Karachi',
    rating: 5,
    text: 'The Mehndi sharara set was absolutely gorgeous. Everyone at the event was asking where we got it. The color customization option is a game changer!',
    avatar: 'FR',
    color: 'from-purple-400 to-plum-500',
  },
  {
    name: 'Sana Ahmed',
    city: 'Islamabad',
    rating: 5,
    text: 'Amazing quality and the WhatsApp ordering is so convenient. My daughter felt like a princess in her party wear frock. Highly recommend!',
    avatar: 'SA',
    color: 'from-amber-400 to-orange-500',
  },
  {
    name: 'Hira Khan',
    city: 'Rawalpindi',
    rating: 5,
    text: 'Fast delivery and the packaging was beautiful! The outfit fits perfectly and the fabric is so soft. My little one loves it!',
    avatar: 'HK',
    color: 'from-teal-400 to-emerald-500',
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className={i < count ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-white">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="font-accent text-brand-500 text-2xl">Testimonials</span>
          <h2 className="section-heading mt-2">Happy Little Stars & Mamas</h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-cream rounded-2xl p-6 hover:shadow-card transition-all duration-300 hover:-translate-y-1"
            >
              <StarRating count={t.rating} />
              <p className="font-body text-gray-600 text-sm leading-relaxed mt-4 mb-6">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-sm`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="font-body font-semibold text-gray-900 text-sm">{t.name}</p>
                  <p className="font-body text-gray-400 text-xs">{t.city}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
