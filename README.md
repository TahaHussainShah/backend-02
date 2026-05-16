# Bob & Blossom Kids Fashion — Converted Stack

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router, TypeScript) |
| Backend | NestJS 10 (Modular Architecture) |
| Database | PostgreSQL (via pgAdmin) |
| ORM | TypeORM |
| Media Storage | Cloudinary (images + videos) |
| Auth | JWT + Passport |
| Docs | Swagger (`/api/docs`) |

---

## Backend Setup (`/backend`)

### 1. Create PostgreSQL database

Open pgAdmin and create a new database:
```sql
CREATE DATABASE bob_and_blossom;
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials and Cloudinary keys
```

Key variables:
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=bob_and_blossom

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

JWT_SECRET=your_secret_here
```

### 3. Install & run

```bash
npm install
npm run start:dev     # development (hot reload)
npm run build         # production build
npm run start:prod    # production
```

### 4. Seed the database

```bash
npm run seed
# Creates admin, default settings, and 4 sample products
# Admin: admin@bobandblossom.pk / Admin@123
```

### 5. API Documentation

Visit `http://localhost:5000/api/docs` for interactive Swagger UI.

---

## Frontend Setup (`/frontend`)

The frontend is unchanged Next.js. Only two things updated:
- `src/types/index.ts` — `_id` replaced with `id` (PostgreSQL UUIDs)
- `src/lib/api.ts` — same endpoints, reflects new id field
- All pages/components — `._id` → `.id` references fixed

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

npm install
npm run dev
```

---

## Migration Summary: Express + MongoDB → NestJS + PostgreSQL

### What Changed

#### Backend (Full Rewrite)

| Old (Express/Mongoose) | New (NestJS/TypeORM) |
|------------------------|----------------------|
| `mongoose.Schema` | TypeORM `@Entity()` classes |
| `mongoose.model()` | TypeORM `Repository<T>` |
| `ObjectId` (`_id`) | UUID (`id`) via `@PrimaryGeneratedColumn('uuid')` |
| Express `app.js` + `server.js` | NestJS `AppModule` + `main.ts` |
| Express routers | NestJS `@Controller()` + `@Module()` |
| Plain middleware (`protect`) | NestJS Guards (`JwtAuthGuard`) |
| `errorHandler.js` | `AllExceptionsFilter` |
| `express-rate-limit` | `@nestjs/throttler` |
| `dotenv` + manual config | `@nestjs/config` (ConfigModule) |
| Mongoose `connect()` | TypeORM `forRootAsync()` |
| `connectDB()` + MongoDB Atlas | PostgreSQL via `pg` driver |

#### Entity → Table Mapping

| Mongoose Model | PostgreSQL Table | Notes |
|----------------|-----------------|-------|
| `Admin` | `admins` | Same fields, UUID pk |
| `Product` | `products` | Sizes/tags as `text[]`, colors/images as related tables |
| `ProductImage` | `product_images` | Extracted from embedded array |
| `ProductColor` | `product_colors` | Extracted from embedded array |
| `Order` | `orders` | Customer info as `jsonb` snapshot |
| `OrderItem` | `order_items` | Related table (was embedded) |
| `Customer` | `customers` | |
| `CustomerAddress` | `customer_addresses` | Extracted from embedded array |
| `Settings` | `settings` | Videos/showcaseVideos as `jsonb` |

#### Frontend (Minimal Changes)

| Old | New |
|-----|-----|
| `product._id` | `product.id` |
| `order._id` | `order.id` |
| `customer._id` | `customer.id` |
| `OrderItem.product` (ObjectId) | `OrderItem.productId` (UUID string) |

---

## Module Architecture (NestJS)

```
src/
├── main.ts                    # Bootstrap + Swagger + CORS
├── app.module.ts              # Root module wiring all features
├── auth/
│   ├── auth.module.ts         # JWT + Passport setup
│   └── jwt.strategy.ts        # JWT validation strategy
├── admin/
│   ├── admin.module.ts
│   ├── admin.controller.ts    # POST /admin/login, GET /admin/me, GET /admin/dashboard
│   ├── admin.service.ts
│   └── entities/admin.entity.ts
├── products/
│   ├── products.module.ts
│   ├── products.controller.ts
│   ├── products.service.ts
│   ├── dto/create-product.dto.ts
│   └── entities/
│       ├── product.entity.ts
│       ├── product-image.entity.ts
│       └── product-color.entity.ts
├── orders/
│   ├── orders.module.ts
│   ├── orders.controller.ts
│   ├── orders.service.ts
│   └── entities/
│       ├── order.entity.ts
│       └── order-item.entity.ts
├── customers/
│   ├── customers.module.ts
│   ├── customers.controller.ts
│   ├── customers.service.ts
│   └── entities/
│       ├── customer.entity.ts
│       └── customer-address.entity.ts
├── settings/
│   ├── settings.module.ts
│   ├── settings.controller.ts
│   ├── settings.service.ts
│   └── entities/settings.entity.ts
├── upload/
│   ├── upload.module.ts
│   └── upload.controller.ts   # Multer + Cloudinary
├── cloudinary/
│   ├── cloudinary.module.ts
│   └── cloudinary.service.ts  # upload/delete wrapper
├── common/
│   ├── guards/jwt-auth.guard.ts
│   ├── decorators/current-admin.decorator.ts
│   └── filters/all-exceptions.filter.ts
└── database/
    └── seed.ts                # Standalone seeder script
```

---

## API Endpoints (unchanged from original)

All endpoints preserved at the same paths:

```
GET    /api/health
GET    /api/products
GET    /api/products/categories
GET    /api/products/slug/:slug
GET    /api/products/:id
POST   /api/products          [protected]
PUT    /api/products/:id      [protected]
DELETE /api/products/:id      [protected]

POST   /api/orders
GET    /api/orders            [protected]
GET    /api/orders/stats      [protected]
GET    /api/orders/:id        [protected]
PATCH  /api/orders/:id/status [protected]

GET    /api/customers/lookup
GET    /api/customers         [protected]

GET    /api/settings
PUT    /api/settings          [protected]

POST   /api/upload/image      [protected]
POST   /api/upload/images     [protected]
POST   /api/upload/video      [protected]
DELETE /api/upload/:publicId  [protected]

POST   /api/admin/login
GET    /api/admin/me          [protected]
GET    /api/admin/dashboard   [protected]
```
