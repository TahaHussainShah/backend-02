import { Suspense } from 'react';
import HeroSection from '@/components/home/HeroSection';
import CategoriesSection from '@/components/home/CategoriesSection';
import FeaturedVideoSection from '@/components/home/FeaturedVideoSection';
import FeaturedProductsSection from '@/components/home/FeaturedProductsSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import CTASection from '@/components/home/CTASection';
import { settingsApi, productsApi } from '@/lib/api';

async function getPageData() {
  try {
    const [settingsRes, productsRes] = await Promise.all([
      settingsApi.get(),
      productsApi.getAll({ featured: 'true', limit: 8 }),
    ]);
    return {
      settings: settingsRes.data.data,
      featuredProducts: productsRes.data.data,
    };
  } catch {
    return { settings: null, featuredProducts: [] };
  }
}

export default async function HomePage() {
  const { settings, featuredProducts } = await getPageData();

  return (
    <>
      <HeroSection heroVideoUrl={settings?.heroVideo?.url} />
      <CategoriesSection />
      <FeaturedVideoSection featuredVideoUrl={settings?.featuredVideo?.url} />
      <FeaturedProductsSection products={featuredProducts} />
      <TestimonialsSection />
      <CTASection whatsappNumber={settings?.whatsappNumber} />
    </>
  );
}
