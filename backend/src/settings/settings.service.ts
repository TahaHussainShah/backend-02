// settings.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Settings } from './entities/settings.entity';

const SETTINGS_KEY = 'global';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Settings) private settingsRepo: Repository<Settings>,
  ) {}

  async get() {
    let settings = await this.settingsRepo.findOne({ where: { key: SETTINGS_KEY } });
    if (!settings) {
      settings = await this.settingsRepo.save(
        this.settingsRepo.create({ key: SETTINGS_KEY }),
      );
    }
    return settings;
  }

  async update(body: Partial<Settings>) {
    let settings = await this.settingsRepo.findOne({ where: { key: SETTINGS_KEY } });
    if (!settings) {
      settings = this.settingsRepo.create({ key: SETTINGS_KEY });
    }
    Object.assign(settings, body);
    return this.settingsRepo.save(settings);
  }
}
