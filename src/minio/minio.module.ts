import { Module } from '@nestjs/common';
import { MinIoService } from './minio.service';
import { MinIoController } from './minio.controller';

@Module({
  providers: [MinIoService],
  controllers: [MinIoController],
  exports: [MinIoService]
})
export class MinIoModule { }
