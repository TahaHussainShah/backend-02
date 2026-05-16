const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const { DataSource } = require('typeorm');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

const Admin = require('../dist/admin/entities/admin.entity').Admin;
const Product = require('../dist/products/entities/product.entity').Product;
const ProductImage = require('../dist/products/entities/product-image.entity').ProductImage;
const ProductColor = require('../dist/products/entities/product-color.entity').ProductColor;
const Order = require('../dist/orders/entities/order.entity').Order;
const OrderItem = require('../dist/orders/entities/order-item.entity').OrderItem;
const Customer = require('../dist/customers/entities/customer.entity').Customer;
const CustomerAddress = require('../dist/customers/entities/customer-address.entity').CustomerAddress;
const Settings = require('../dist/settings/entities/settings.entity').Settings;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bob_and_blossom',
  entities: [Admin, Product, ProductImage, ProductColor, Order, OrderItem, Customer, CustomerAddress, Settings],
  synchronize: true,
});

async function run() {
  const picsDir = path.resolve(__dirname, '..', '..', 'pictures');
  if (!fs.existsSync(picsDir)) {
    console.error('Pictures directory not found:', picsDir);
    process.exit(1);
  }

  const files = fs.readdirSync(picsDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  if (files.length === 0) {
    console.log('No image files found in pictures folder');
    process.exit(0);
  }

  await AppDataSource.initialize();
  const productRepo = AppDataSource.getRepository(Product);
  const imageRepo = AppDataSource.getRepository(ProductImage);
  const colorRepo = AppDataSource.getRepository(ProductColor);

  for (const file of files) {
    try {
      const filePath = path.join(picsDir, file);
      console.log('Uploading', filePath);
      const res = await cloudinary.uploader.upload(filePath, {
        folder: 'bob-and-blossom/imported',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      });

      const name = path.parse(file).name.replace(/[-_]+/g, ' ').trim();
      const product = productRepo.create({
        name,
        description: `${name} - imported from pictures folder`,
        price: 2999,
        originalPrice: 3999,
        category: 'other',
        sizes: ['1-2Y', '2-3Y', '3-4Y'],
        tags: ['imported'],
        featured: false,
        inStock: true,
      });

      await productRepo.save(product);

      const img = imageRepo.create({
        url: res.secure_url,
        publicId: res.public_id,
        alt: name,
        productId: product.id,
      });
      await imageRepo.save(img);

      console.log('Created product:', product.id, name);
    } catch (err) {
      console.error('Error processing file', file, err);
    }
  }

  await AppDataSource.destroy();
  console.log('Import complete');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
