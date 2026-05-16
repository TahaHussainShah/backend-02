import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Admin } from './entities/admin.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { Customer } from '../customers/entities/customer.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin) private adminRepo: Repository<Admin>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(Customer) private customerRepo: Repository<Customer>,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const admin = await this.adminRepo
      .createQueryBuilder('admin')
      .addSelect('admin.password')
      .where('admin.email = :email', { email: email.toLowerCase() })
      .getOne();

    if (!admin || !(await admin.comparePassword(password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ id: admin.id });
    return {
      token,
      data: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    };
  }

  async getDashboardStats() {
    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      revenueData,
      recentOrders,
      featuredProducts,
    ] = await Promise.all([
      this.productRepo.count(),
      this.orderRepo.count(),
      this.customerRepo.count(),
      this.orderRepo
        .createQueryBuilder('order')
        .select('SUM(order.totalAmount)', 'total')
        .getRawOne(),
      this.orderRepo.find({
        order: { createdAt: 'DESC' },
        take: 8,
        select: ['id', 'orderNumber', 'totalAmount', 'status', 'createdAt', 'customer'],
      }),
      this.productRepo.find({
        where: { featured: true },
        take: 6,
        select: ['id', 'name', 'price', 'category'],
        relations: ['images'],
      }),
    ]);

    return {
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue: parseFloat(revenueData?.total || '0'),
      recentOrders,
      featuredProducts,
    };
  }
}
