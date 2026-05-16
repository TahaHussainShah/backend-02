import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService implements OnModuleInit {
  constructor(private config: ConfigService) {}

  onModuleInit() {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
  }

  async upload(
    fileBuffer: Buffer,
    mimeType: string,
    options: Record<string, any> = {},
  ): Promise<{ url: string; publicId: string }> {
    const b64 = fileBuffer.toString('base64');
    const dataURI = `data:${mimeType};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: 'bob-and-blossom',
      ...options,
    });

    return { url: result.secure_url, publicId: result.public_id };
  }

  async uploadImage(
    fileBuffer: Buffer,
    mimeType: string,
    folder = 'bob-and-blossom/products',
  ) {
    return this.upload(fileBuffer, mimeType, {
      folder,
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    });
  }

  async uploadVideo(
    fileBuffer: Buffer,
    mimeType: string,
    folder = 'bob-and-blossom/videos',
  ) {
    return this.upload(fileBuffer, mimeType, {
      folder,
      resource_type: 'video',
    });
  }

  async delete(publicId: string, resourceType: 'image' | 'video' = 'image') {
    return cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  }
}
