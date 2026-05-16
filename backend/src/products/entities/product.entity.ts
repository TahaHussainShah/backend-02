import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { ProductImage } from './product-image.entity';
import { ProductColor } from './product-color.entity';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const slugifyFn = require('slugify');

export enum ProductCategory {
  MEHNDI = 'mehndi',
  BARAT = 'barat',
  PARTY_WEAR = 'party-wear',
  FORMAL = 'formal',
  CASUAL = 'casual',
  LEHENGA_CHOLI = 'lehenga-choli',
  OTHER = 'other',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ length: 2000 })
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  originalPrice: number;

  @Column({ type: 'enum', enum: ProductCategory })
  category: ProductCategory;

  @Column('text', { array: true, default: '{}' })
  sizes: string[];

  @Column('text', { array: true, default: '{}' })
  tags: string[];

  @Column({ default: false })
  featured: boolean;

  @Column({ default: true })
  inStock: boolean;

  @Column('decimal', { precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ default: 0 })
  reviewCount: number;

  @Column('jsonb', { nullable: true })
  video: { url: string; publicId?: string } | null;

  @OneToMany(() => ProductImage, (img) => img.product, {
    cascade: true,
    eager: true,
  })
  images: ProductImage[];

  @OneToMany(() => ProductColor, (col) => col.product, {
    cascade: true,
    eager: true,
  })
  colors: ProductColor[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  generateSlug() {
    if (!this.slug) {
      this.slug = slugifyFn(this.name, { lower: true });
    }
  }

  get discountPercent(): number {
    if (this.originalPrice && this.originalPrice > this.price) {
      return Math.round(
        ((this.originalPrice - this.price) / this.originalPrice) * 100,
      );
    }
    return 0;
  }
}
