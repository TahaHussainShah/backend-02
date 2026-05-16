import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Customer } from '../customers/entities/customer.entity';
import { CustomerAddress } from '../customers/entities/customer-address.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    @InjectRepository(Customer) private customerRepo: Repository<Customer>,
    @InjectRepository(CustomerAddress)
    private addressRepo: Repository<CustomerAddress>,
  ) {}

  private async generateOrderNumber(): Promise<string> {
    const count = await this.orderRepo.count();
    return `BB-${String(count + 1).padStart(5, '0')}`;
  }

  async create(body: { customer: any; items: any[]; totalAmount: number }) {
    const { customer, items, totalAmount } = body;

    const order = this.orderRepo.create({
      orderNumber: await this.generateOrderNumber(),
      customer,
      totalAmount,
    });
    await this.orderRepo.save(order as any);

    // Save order items
    const itemEntities = items.map((item) =>
      this.itemRepo.create({
        ...item,
        orderId: order.id,
      }),
    );
    await this.itemRepo.save(itemEntities as any);

    // Upsert customer profile
    let cust = await this.customerRepo.findOne({
      where: { email: customer.email.toLowerCase() },
    });
    if (!cust) {
      cust = this.customerRepo.create({
        name: customer.name,
        email: customer.email.toLowerCase(),
        phone: customer.phone,
        totalOrders: 1,
        totalSpent: totalAmount,
      });
    } else {
      cust.name = customer.name;
      cust.phone = customer.phone;
      cust.totalOrders += 1;
      cust.totalSpent = Number(cust.totalSpent) + Number(totalAmount);
    }
    await this.customerRepo.save(cust as any);

    // Add address
    const addr = this.addressRepo.create({
      customerId: cust.id,
      city: customer.city,
      address: customer.address,
      postalCode: customer.postalCode,
    });
    await this.addressRepo.save(addr);

    return this.orderRepo.findOne({ where: { id: order.id }, relations: ['items'] });
  }

  async findAll(query: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = query;
    const qb = this.orderRepo
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .orderBy('order.createdAt', 'DESC');

    if (status) qb.where('order.status = :status', { status });

    const total = await qb.getCount();
    qb.skip((Number(page) - 1) * Number(limit)).take(Number(limit));
    const orders = await qb.getMany();

    return {
      data: orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  }

  async findById(id: string) {
    const order = await this.orderRepo.findOne({ where: { id }, relations: ['items'] });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    order.status = status;
    return this.orderRepo.save(order);
  }

  async getStats() {
    const [totalOrders, revenueData, recentOrders, statusBreakdown] =
      await Promise.all([
        this.orderRepo.count(),
        this.orderRepo
          .createQueryBuilder('order')
          .select('SUM(order.totalAmount)', 'total')
          .getRawOne(),
        this.orderRepo.find({
          order: { createdAt: 'DESC' },
          take: 5,
          select: ['id', 'orderNumber', 'totalAmount', 'status', 'createdAt'],
        }),
        this.orderRepo
          .createQueryBuilder('order')
          .select('order.status', 'status')
          .addSelect('COUNT(*)', 'count')
          .groupBy('order.status')
          .getRawMany(),
      ]);

    return {
      totalOrders,
      totalRevenue: parseFloat(revenueData?.total || '0'),
      recentOrders,
      statusBreakdown,
    };
  }
}