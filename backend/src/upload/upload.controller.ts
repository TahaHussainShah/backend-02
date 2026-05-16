import {
  Controller,
  Post,
  Delete,
  Param,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm',
];

const multerOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req: any, file: any, cb: any) => {
    if (ALLOWED_MIME.includes(file.mimetype)) cb(null, true);
    else cb(new BadRequestException('Invalid file type. Only images and videos allowed.'), false);
  },
};

@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadController {
  constructor(private cloudinary: CloudinaryService) {}

  // POST /api/upload/image
  @Post('image')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const data = await this.cloudinary.uploadImage(file.buffer, file.mimetype);
    return { success: true, data };
  }

  // POST /api/upload/images (multiple)
  @Post('images')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 10, multerOptions))
  async uploadImages(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) throw new BadRequestException('No files uploaded');
    const data = await Promise.all(
      files.map((f) => this.cloudinary.uploadImage(f.buffer, f.mimetype)),
    );
    return { success: true, data };
  }

  // POST /api/upload/video
  @Post('video')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('video', multerOptions))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded');
    const data = await this.cloudinary.uploadVideo(file.buffer, file.mimetype);
    return { success: true, data };
  }

  // DELETE /api/upload/:publicId
  @Delete(':publicId')
  async deleteMedia(
    @Param('publicId') publicId: string,
    @Query('type') type: 'image' | 'video' = 'image',
  ) {
    await this.cloudinary.delete(publicId, type);
    return { success: true, message: 'Media deleted successfully' };
  }
}
