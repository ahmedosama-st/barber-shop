import { Global, Module } from '@nestjs/common';
import { InfobipService } from './infobip/infobip.service';
import { MinIoService } from './minio/minio.service';
import { CacheModule } from '@nestjs/cache-manager';

const providers = [InfobipService, MinIoService];

@Global()
@Module({
  imports: [CacheModule.register()],
  providers,
  exports: [...providers],
})
export class SharedModule {}
