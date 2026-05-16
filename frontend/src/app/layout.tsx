import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';

export const metadata: Metadata = {
  title: {
    default: 'Bob & Blossom | Kids Fashion Boutique Pakistan',
    template: '%s | Bob & Blossom',
  },
  description: 'Premium kids ethnic wear — Lehenga Choli, Mehndi outfits, Barat dresses, Party wear. Fully customizable sizes and colors.',
  keywords: ['kids fashion', 'pakistan', 'lehenga choli', 'kids ethnic wear', 'mehndi dress', 'barat outfit'],
  openGraph: {
    title: 'Bob & Blossom | Kids Fashion Boutique',
    description: 'Dress Your Little Stars in Magic ✨',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#1a1a1a',
              borderRadius: '12px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#E8426A', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
