import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  async get() {
    const data = await this.settingsService.get();
    return { success: true, data };
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async update(@Body() body: any) {
    const data = await this.settingsService.update(body);
    return { success: true, data };
  }
}
