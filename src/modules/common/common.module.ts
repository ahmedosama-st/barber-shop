import { Global, Logger, Module } from '@nestjs/common';
import { LoggerService } from '@common/logger.service';
import { ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { InfobipService } from '@modules/shared/infobip/infobip.service';
import { MinIoService } from '@modules/shared/minio/minio.service';

@Global()
@Module({
  imports: [CacheModule.register()],
  providers: [
    LoggerService,
    ConfigService,
    Logger,
    InfobipService,
    MinIoService,
  ],
  exports: [LoggerService, InfobipService, MinIoService],
})
export class CommonModule {}
