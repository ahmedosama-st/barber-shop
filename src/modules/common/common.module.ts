import { Module } from '@nestjs/common';
import { LoggerService } from '@common/logger.service';
import { ConfigService } from '@nestjs/config';

@Module({
  providers: [LoggerService, ConfigService],
  exports: [LoggerService],
})
export class CommonModule {}
