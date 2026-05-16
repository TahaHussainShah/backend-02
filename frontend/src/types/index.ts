// All IDs are now UUIDs (strings) from PostgreSQL
// _id → id throughout

export interface Product {
  id: string;           // UUID (was _id in MongoDB)
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  sizes: string[];
  colors: ProductColor[];
  images: ProductImage[];
  video?: { url: string; publicId?: string };
  featured: boolean;
  inStock: boolean;
  tags?: string[];
  rating?: number;
  reviewCount?: number;
  discountPercent?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id?: string;
  url: string;
  publicId?: string;
  alt?: string;
}

export interface ProductColor {
  id?: string;
  name: string;
  hex: string;
}

export interface OrderItem {
  productId: string;     // UUID reference (was product: ObjectId)
  productName: string;
  productImage?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: { name: string; hex: string };
}

export interface Order {
  id: string;           // UUID (was _id)
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    postalCode?: string;
    notes?: string;
  };
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  whatsappSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddress {
  id?: string;
  city: string;
  address: string;
  postalCode?: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;           // UUID (was _id)
  name: string;
  email: string;
  phone?: string;
  addresses: CustomerAddress[];
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export interface Settings {
  id: string;           // UUID (was _id)
  key: string;
  whatsappNumber: string;
  heroVideo?: { url: string; publicId?: string };
  featuredVideo?: { url: string; publicId?: string };
  showcaseVideos?: { url: string; publicId?: string; title?: string }[];
  brandName: string;
  tagline: string;
  instagramUrl?: string;
  facebookUrl?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: PaginationMeta;
}
