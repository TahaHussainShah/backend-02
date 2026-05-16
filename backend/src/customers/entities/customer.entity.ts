import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CustomerAddress } from './customer-address.entity';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: 0 })
  totalOrders: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  totalSpent: number;

  @OneToMany(() => CustomerAddress, (addr) => addr.customer, {
    cascade: true,
    eager: true,
  })
  addresses: CustomerAddress[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
