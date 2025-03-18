import { Global, Logger, Module } from '@nestjs/common';
import { LoggerService } from '@common/logger.service';
import { ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { InfobipService } from '@common/infobip.service';
import { MinIoService } from '@common/minio.service';
import { FirebaseService } from '@common/firebase.service';

@Global()
@Module({
  imports: [CacheModule.register()],
  providers: [
    LoggerService,
    ConfigService,
    Logger,
    InfobipService,
    MinIoService,
    FirebaseService,
  ],
  exports: [LoggerService, InfobipService, MinIoService, FirebaseService],
})
export class CommonModule {}
