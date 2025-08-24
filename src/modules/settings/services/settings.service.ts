import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SettingsEntity } from '@modules/settings/entities/settings.entity';
import { Repository } from 'typeorm';
import { SettingsDto } from '@modules/settings/dtos/settings.dto';
import { instanceToPlain, plainToInstance } from 'class-transformer';
import { merge } from 'lodash';
import { CacheService } from '@common/cache.service';
import { ms } from '@common/helpers/helper-fns';
import { HttpStatusCode } from 'axios';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SettingsEntity)
    private readonly settingsRepository: Repository<SettingsEntity>,
    private readonly cache: CacheService,
  ) {}

  async getSettings(): Promise<SettingsDto> {
    const settings = await this.settingsRepository.findOne({
      select: ['data'],
      where: {
        deletedAt: null,
      },
    });

    if (!settings) {
      throw new UnprocessableEntityException({
        message: 'The server cannot handle the incoming request currently',
        details:
          'One or more settings are not configured yet. Please contact the administrator.',
        statusCode: HttpStatusCode.UnprocessableEntity,
      });
    }

    return plainToInstance(SettingsDto, settings.data);
  }

  async getSettingsByKey(key: keyof SettingsDto): Promise<any> {
    const cacheKey = 'settings';
    const cachedSettings = await this.cache.get<SettingsDto>(cacheKey);

    if (cachedSettings) {
      return cachedSettings[key];
    }

    const settings = await this.getSettings();

    return settings[key];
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
      await this.cache.set(cacheKey, newSettings, ms('20m'));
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
    await this.cache.set(cacheKey, updatedSettings, ms('20m'));
    return updatedSettings;
  }
}
