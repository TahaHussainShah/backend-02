import * as dotenv from 'dotenv';
dotenv.config();

import { DataSource } from 'typeorm';
import { Admin, AdminRole } from '../admin/entities/admin.entity';
import { Settings } from '../settings/entities/settings.entity';
import { Product, ProductCategory } from '../products/entities/product.entity';
import { ProductImage } from '../products/entities/product-image.entity';
import { ProductColor } from '../products/entities/product-color.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Customer } from '../customers/entities/customer.entity';
import { CustomerAddress } from '../customers/entities/customer-address.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bob_and_blossom',
  entities: [
    Admin, Product, ProductImage, ProductColor,
    Order, OrderItem, Customer, CustomerAddress, Settings,
  ],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Seeding PostgreSQL database...');

  const adminRepo = AppDataSource.getRepository(Admin);
  const settingsRepo = AppDataSource.getRepository(Settings);
  const productRepo = AppDataSource.getRepository(Product);
  const imageRepo = AppDataSource.getRepository(ProductImage);
  const colorRepo = AppDataSource.getRepository(ProductColor);

  // Admin
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bobandblossom.pk';
  const existing = await adminRepo.findOne({ where: { email: adminEmail } });
  if (!existing) {
    const admin = adminRepo.create({
      name: 'Bob & Blossom Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: AdminRole.SUPER_ADMIN,
    });
    await adminRepo.save(admin);
    console.log('✅ Admin created');
  } else {
    existing.name = 'Bob & Blossom Admin';
    existing.role = AdminRole.SUPER_ADMIN;
    existing.password = process.env.ADMIN_PASSWORD || 'Admin@123';
    await adminRepo.save(existing);
    console.log('ℹ️  Admin already exists');
  }

  // Settings
  const existingSettings = await settingsRepo.findOne({ where: { key: 'global' } });
  if (!existingSettings) {
    await settingsRepo.save(
      settingsRepo.create({
        key: 'global',
        whatsappNumber: '+923001234567',
        brandName: 'Bob & Blossom',
        tagline: 'Dress Your Little Stars in Magic ✨',
      }),
    );
    console.log('✅ Default settings created');
  }

  // Sample Products
  const count = await productRepo.count();
  if (count === 0) {
    const sampleProducts = [
      {
        name: 'Bridal Lehenga Choli - Rose Gold',
        description: 'Exquisite rose gold lehenga choli perfect for little brides at Barat ceremonies.',
        price: 8500,
        originalPrice: 10000,
        category: ProductCategory.BARAT,
        sizes: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y'],
        tags: ['barat', 'lehenga', 'embroidered', 'silk'],
        featured: true,
        images: [
          { url: 'https://placehold.co/600x800/f9d4d4/8B4367?text=Rose+Gold+Lehenga', alt: 'Rose Gold Lehenga Front' },
        ],
        colors: [
          { name: 'Rose Gold', hex: '#B76E79' },
          { name: 'Ivory', hex: '#FFFFF0' },
        ],
      },
      {
        name: 'Mehndi Sharara Set - Lime Green',
        description: 'Vibrant lime green sharara set designed for Mehndi celebrations.',
        price: 6500,
        originalPrice: 8000,
        category: ProductCategory.MEHNDI,
        sizes: ['3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y'],
        tags: ['mehndi', 'sharara', 'mirror-work'],
        featured: true,
        images: [
          { url: 'https://placehold.co/600x800/d4f9d4/2D6A4F?text=Mehndi+Sharara', alt: 'Mehndi Sharara' },
        ],
        colors: [
          { name: 'Lime Green', hex: '#7BC67E' },
          { name: 'Mustard', hex: '#FFCF40' },
        ],
      },
      {
        name: 'Party Wear Frock - Princess Collection',
        description: 'Dreamy princess frock for parties and special occasions.',
        price: 4500,
        category: ProductCategory.PARTY_WEAR,
        sizes: ['1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y'],
        tags: ['party', 'frock', 'princess'],
        featured: true,
        images: [
          { url: 'https://placehold.co/600x800/ffd4e8/8B1A4A?text=Princess+Frock', alt: 'Princess Frock' },
        ],
        colors: [
          { name: 'Baby Pink', hex: '#FFB6C1' },
          { name: 'Lavender', hex: '#E6E6FA' },
        ],
      },
      {
        name: 'Casual Lawn Suit - Floral Print',
        description: 'Comfortable and stylish casual lawn suit perfect for everyday wear.',
        price: 2800,
        category: ProductCategory.CASUAL,
        sizes: ['1-2Y', '2-3Y', '3-4Y', '4-5Y'],
        tags: ['casual', 'lawn', 'floral'],
        featured: false,
        images: [
          { url: 'https://placehold.co/600x800/fff9d4/6B5200?text=Casual+Suit', alt: 'Casual Lawn Suit' },
        ],
        colors: [
          { name: 'Peach', hex: '#FFCBA4' },
          { name: 'Mint', hex: '#98FF98' },
        ],
      },
    ];

    for (const p of sampleProducts) {
      const { images, colors, ...productData } = p;
      const product = await productRepo.save(productRepo.create(productData as any)) as unknown as Product;

      await imageRepo.save(images.map((img) => imageRepo.create({ ...img, productId: product.id })) as any);
      await colorRepo.save(colors.map((c) => colorRepo.create({ ...c, productId: product.id })) as any);
    }

    console.log(`✅ ${sampleProducts.length} sample products created`);
  }

  console.log('\n🌸 Database seeded successfully!');
  console.log(`📧 Admin Email: ${process.env.ADMIN_EMAIL || 'admin@bobandblossom.pk'}`);
  console.log(`🔑 Admin Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  await AppDataSource.destroy();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});