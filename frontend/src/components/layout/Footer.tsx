'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Instagram, Facebook, MessageCircle, Heart } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (pathname.startsWith('/admin')) return null;

  if (!isHydrated) return null;

  return (
    <footer className="bg-gray-900 text-white">
      <div className="section-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <span className="font-accent text-4xl text-brand-400">Bob & Blossom</span>
            <p className="mt-4 font-body text-gray-400 text-sm leading-relaxed max-w-xs">
              Dress your little stars in magic. Premium kids ethnic wear crafted with love — fully customizable for every celebration.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-brand-500 flex items-center justify-center transition-all duration-200 hover:scale-110">
                <Instagram size={18} />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-brand-500 flex items-center justify-center transition-all duration-200 hover:scale-110">
                <Facebook size={18} />
              </a>
              <a href="https://wa.me/923001234567" target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#25D366] flex items-center justify-center transition-all duration-200 hover:scale-110">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-body font-semibold text-white mb-4 tracking-wider uppercase text-xs">Shop</h4>
            <ul className="space-y-3">
              {['Mehndi Outfits', 'Barat Dresses', 'Party Wear', 'Formal Wear', 'Casual Wear'].map((item) => (
                <li key={item}>
                  <Link href="/shop" className="font-body text-gray-400 text-sm hover:text-brand-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-body font-semibold text-white mb-4 tracking-wider uppercase text-xs">Info</h4>
            <ul className="space-y-3">
              <li><Link href="/" className="font-body text-gray-400 text-sm hover:text-brand-400 transition-colors">About Us</Link></li>
              <li><Link href="/" className="font-body text-gray-400 text-sm hover:text-brand-400 transition-colors">Customization</Link></li>
              <li><Link href="/" className="font-body text-gray-400 text-sm hover:text-brand-400 transition-colors">Size Guide</Link></li>
              <li><Link href="/" className="font-body text-gray-400 text-sm hover:text-brand-400 transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-gray-500 text-sm">
            © {new Date().getFullYear()} Bob & Blossom. All rights reserved.
          </p>
          <p className="font-body text-gray-500 text-sm flex items-center gap-1">
            Made with <Heart size={14} className="text-brand-500 fill-brand-500" /> in Pakistan
          </p>
        </div>
      </div>
    </footer>
  );
}
