import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';

import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CustomersModule } from './customers/customers.module';
import { UploadModule } from './upload/upload.module';
import { SettingsModule } from './settings/settings.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';

import { Admin } from './admin/entities/admin.entity';
import { Product } from './products/entities/product.entity';
import { ProductImage } from './products/entities/product-image.entity';
import { ProductColor } from './products/entities/product-color.entity';
import { Order } from './orders/entities/order.entity';
import { OrderItem } from './orders/entities/order-item.entity';
import { Customer } from './customers/entities/customer.entity';
import { CustomerAddress } from './customers/entities/customer-address.entity';
import { Settings } from './settings/entities/settings.entity';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true }),

    // PostgreSQL via TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'postgres'),
        password: config.get('DB_PASSWORD', ''),
        database: config.get('DB_NAME', 'bob_and_blossom'),
        entities: [
          Admin,
          Product,
          ProductImage,
          ProductColor,
          Order,
          OrderItem,
          Customer,
          CustomerAddress,
          Settings,
        ],
        synchronize: config.get('NODE_ENV') !== 'production', // auto-sync in dev
        logging: config.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    // Rate limiting (replaces express-rate-limit)
    ThrottlerModule.forRoot([{ ttl: 15 * 60 * 1000, limit: 200 }]),

    // Feature modules
    CloudinaryModule,
    AuthModule,
    AdminModule,
    ProductsModule,
    OrdersModule,
    CustomersModule,
    UploadModule,
    SettingsModule,
  ],
})
export class AppModule {}
