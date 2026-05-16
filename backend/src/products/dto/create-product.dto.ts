import {
  IsString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsOptional,
  IsArray,
  ValidateNested,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProductCategory } from '../entities/product.entity';

class ColorDto {
  @IsString() name: string;
  @IsString() hex: string;
}

class ImageDto {
  @IsString() url: string;
  @IsOptional() @IsString() publicId?: string;
  @IsOptional() @IsString() alt?: string;
}

class VideoDto {
  @IsString() url: string;
  @IsOptional() @IsString() publicId?: string;
}

export class CreateProductDto {
  @IsString() @MaxLength(100) name: string;
  @IsString() @MaxLength(2000) description: string;
  @IsNumber() @Min(0) price: number;
  @IsOptional() @IsNumber() @Min(0) originalPrice?: number;
  @IsEnum(ProductCategory) category: ProductCategory;
  @IsOptional() @IsArray() @IsString({ each: true }) sizes?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() inStock?: boolean;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ColorDto) colors?: ColorDto[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ImageDto) images?: ImageDto[];
  @IsOptional() @ValidateNested() @Type(() => VideoDto) video?: VideoDto;
}
