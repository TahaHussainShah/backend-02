import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private customerRepo: Repository<Customer>,
  ) {}

  async lookupByEmail(email: string) {
    const customer = await this.customerRepo.findOne({
      where: { email: email.toLowerCase() },
      relations: ['addresses'],
    });
    if (!customer) return null;

    const lastAddress = customer.addresses[customer.addresses.length - 1];
    return {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      city: lastAddress?.city,
      address: lastAddress?.address,
      postalCode: lastAddress?.postalCode,
    };
  }

  async findAll(query: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = query;
    const [customers, total] = await this.customerRepo.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      relations: ['addresses'],
    });

    return {
      data: customers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  }
}
