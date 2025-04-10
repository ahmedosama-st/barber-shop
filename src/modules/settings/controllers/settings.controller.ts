// settings.controller.ts
import { Body, Controller, Get, Post } from '@nestjs/common';
import { SettingsService } from '@modules/settings/services/settings.service';
import { SettingsDto } from '@modules/settings/dtos/settings.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async getSettings(): Promise<SettingsDto> {
    return this.settingsService.getSettings();
  }

  @Post()
  async updateSettings(
    @Body() settingsDto: SettingsDto,
  ): Promise<{ message: string; settings: SettingsDto }> {
    const settings = await this.settingsService.updateSettings(settingsDto);
    return { message: 'Settings updated successfully', settings };
  }
}
