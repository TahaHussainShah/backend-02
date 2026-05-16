import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { ProductColor } from './entities/product-color.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(ProductImage) private imageRepo: Repository<ProductImage>,
    @InjectRepository(ProductColor) private colorRepo: Repository<ProductColor>,
    private cloudinary: CloudinaryService,
  ) {}

  async findAll(query: {
    category?: string;
    featured?: string;
    sort?: string;
    page?: number;
    limit?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
  }) {
    const { category, featured, sort, page = 1, limit = 12, search, minPrice, maxPrice } = query;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.images', 'images')
      .leftJoinAndSelect('product.colors', 'colors');

    if (category) qb.andWhere('product.category = :category', { category });
    if (featured === 'true') qb.andWhere('product.featured = true');
    if (search)
      qb.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search OR :searchTag = ANY(product.tags))',
        { search: `%${search}%`, searchTag: search },
      );
    if (minPrice) qb.andWhere('product.price >= :minPrice', { minPrice: Number(minPrice) });
    if (maxPrice) qb.andWhere('product.price <= :maxPrice', { maxPrice: Number(maxPrice) });

    if (sort === 'price-asc') qb.orderBy('product.price', 'ASC');
    else if (sort === 'price-desc') qb.orderBy('product.price', 'DESC');
    else if (sort === 'popular') qb.orderBy('product.reviewCount', 'DESC');
    else qb.orderBy('product.createdAt', 'DESC');

    const total = await qb.getCount();
    const skip = (Number(page) - 1) * Number(limit);
    qb.skip(skip).take(Number(limit));

    const products = await qb.getMany();
    return {
      data: products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async findById(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['images', 'colors'],
    });
    if (!product) throw new NotFoundException('Product not found');

    const related = await this.productRepo.find({
      where: { category: product.category },
      take: 4,
      relations: ['images'],
    });

    return { data: product, related: related.filter((p) => p.id !== id) };
  }

  async findBySlug(slug: string) {
    const product = await this.productRepo.findOne({
      where: { slug },
      relations: ['images', 'colors'],
    });
    if (!product) throw new NotFoundException('Product not found');

    const related = await this.productRepo.find({
      where: { category: product.category },
      take: 4,
      relations: ['images'],
    });

    return { data: product, related: related.filter((p) => p.id !== product.id) };
  }

  async create(dto: CreateProductDto) {
    const { images, colors, ...rest } = dto;

    const entity = this.productRepo.create(rest as any);
    const saved = await this.productRepo.save(entity as any) as any;
    const productId: string = saved.id;

    if (images?.length) {
      const imgEntities = images.map((img) =>
        this.imageRepo.create({ ...img, productId }),
      );
      await this.imageRepo.save(imgEntities as any);
    }

    if (colors?.length) {
      const colorEntities = colors.map((c) =>
        this.colorRepo.create({ ...c, productId }),
      );
      await this.colorRepo.save(colorEntities as any);
    }

    return this.productRepo.findOne({
      where: { id: productId },
      relations: ['images', 'colors'],
    });
  }

  async update(id: string, dto: Partial<CreateProductDto>) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');

    const { images, colors, ...rest } = dto;

    Object.assign(product, rest);
    await this.productRepo.save(product as any);

    if (images !== undefined) {
      await this.imageRepo.delete({ productId: id });
      if (images.length) {
        const imgEntities = images.map((img) =>
          this.imageRepo.create({ ...img, productId: id }),
        );
        await this.imageRepo.save(imgEntities as any);
      }
    }

    if (colors !== undefined) {
      await this.colorRepo.delete({ productId: id });
      if (colors.length) {
        const colorEntities = colors.map((c) =>
          this.colorRepo.create({ ...c, productId: id }),
        );
        await this.colorRepo.save(colorEntities as any);
      }
    }

    return this.productRepo.findOne({ where: { id }, relations: ['images', 'colors'] });
  }

  async delete(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['images'],
    });
    if (!product) throw new NotFoundException('Product not found');

    for (const img of product.images) {
      if (img.publicId) await this.cloudinary.delete(img.publicId, 'image');
    }
    if (product.video?.publicId) {
      await this.cloudinary.delete(product.video.publicId, 'video');
    }

    await this.productRepo.remove(product);
    return { message: 'Product deleted successfully' };
  }

  async getCategories() {
    const result = await this.productRepo
      .createQueryBuilder('product')
      .select('product.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .groupBy('product.category')
      .orderBy('count', 'DESC')
      .getRawMany();
    return result;
  }
}