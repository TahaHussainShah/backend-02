import {
  Controller,
  Get,
  Query,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  // Public – checkout autofill
  @Get('lookup')
  async lookup(@Query('email') email: string) {
    if (!email) throw new BadRequestException('Email is required');
    const data = await this.customersService.lookupByEmail(email);
    return { success: true, data };
  }

  // Admin protected
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async findAll(@Query() query: any) {
    const result = await this.customersService.findAll(query);
    return { success: true, ...result };
  }
}
