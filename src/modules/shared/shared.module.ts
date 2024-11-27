import { Global, Module } from '@nestjs/common';
import { InfobipService } from './infobip/infobip.service';
import { MinIoService } from './minio/minio.service';

const providers = [InfobipService, MinIoService];

@Global()
@Module({
  providers,
  exports: [...providers],
})
export class SharedModule {}
