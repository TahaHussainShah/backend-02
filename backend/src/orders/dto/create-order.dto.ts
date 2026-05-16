import {
  IsString,
  IsEmail,
  IsNumber,
  IsArray,
  ValidateNested,
  IsOptional,
  IsPositive,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

class OrderCustomerDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() phone: string;
  @IsString() city: string;
  @IsString() address: string;
  @IsOptional() @IsString() postalCode?: string;
  @IsOptional() @IsString() notes?: string;
}

class OrderItemDto {
  @IsString() productId: string;
  @IsString() productName: string;
  @IsOptional() @IsString() productImage?: string;
  @IsNumber() @IsPositive() price: number;
  @IsNumber() @Min(1) quantity: number;
  @IsOptional() @IsString() size?: string;
  @IsOptional() color?: { name: string; hex: string };
}

export class CreateOrderDto {
  @ValidateNested() @Type(() => OrderCustomerDto) customer: OrderCustomerDto;
  @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemDto) items: OrderItemDto[];
  @IsNumber() @IsPositive() totalAmount: number;
}
