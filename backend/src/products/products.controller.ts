import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateProductDto } from './dto/create-product.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  @Get()
  async findAll(@Query() query: any) {
    const result = await this.productsService.findAll(query);
    return { success: true, ...result };
  }

  @Get('categories')
  async getCategories() {
    const data = await this.productsService.getCategories();
    return { success: true, data };
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    const result = await this.productsService.findBySlug(slug);
    return { success: true, ...result };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    const result = await this.productsService.findById(id);
    return { success: true, ...result };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async create(@Body() dto: CreateProductDto) {
    const data = await this.productsService.create(dto);
    return { success: true, data };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async update(@Param('id') id: string, @Body() dto: Partial<CreateProductDto>) {
    const data = await this.productsService.update(id, dto);
    return { success: true, data };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async delete(@Param('id') id: string) {
    const result = await this.productsService.delete(id);
    return { success: true, ...result };
  }
}
