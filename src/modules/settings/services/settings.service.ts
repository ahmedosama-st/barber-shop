import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SettingsEntity } from '@modules/settings/entities/settings.entity';
import { Repository } from 'typeorm';
import { SettingsDto } from '@modules/settings/dtos/settings.dto';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { merge } from 'lodash';
import { CacheService } from '@common/cache.service';
import { ms } from '@common/helpers/helper-fns';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SettingsEntity)
    private readonly settingsRepository: Repository<SettingsEntity>,
    private readonly cache: CacheService,
  ) {}

  async getSettings(): Promise<SettingsDto> {
    const cacheKey = 'settings';
    const cachedSettings = await this.cache.get<SettingsDto>(cacheKey);

    if (cachedSettings) {
      return plainToInstance(SettingsDto, cachedSettings);
    }

    const settings = await this.settingsRepository.findOne({
      select: ['data'],
      where: {
        deletedAt: null,
      },
    });

    if (!settings) {
      return;
    }

    const settingsDto = plainToInstance(SettingsDto, settings.data);

    await this.cache.set(cacheKey, settingsDto, ms('365d'));

    return settingsDto;
  }
  async updateSettings(settings: Partial<SettingsDto>): Promise<SettingsDto> {
    const cacheKey = 'settings';
    const currentSettings = await this.settingsRepository.findOne({
      where: {
        deletedAt: null,
      },
    });

    if (!currentSettings) {
      await this.settingsRepository.save(
        this.settingsRepository.create({
          data: settings,
        }),
      );

      await this.cache.delete(cacheKey);
      const newSettings = await this.getSettings();
      await this.cache.set(cacheKey, newSettings, ms('365d'));
      return newSettings;
    }

    await this.settingsRepository.update(
      currentSettings.id,
      this.settingsRepository.create({
        data: merge(currentSettings.data, instanceToPlain(settings)),
      }),
    );

    await this.cache.delete(cacheKey);
    const updatedSettings = await this.getSettings();
    await this.cache.set(cacheKey, updatedSettings, ms('365d'));
    return updatedSettings;
  }
}
