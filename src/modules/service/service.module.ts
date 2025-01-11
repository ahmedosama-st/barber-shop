import { Module } from '@nestjs/common';
import { ServiceService } from './services/service.service';
import { ServiceController } from './controllers/service.controller';

@Module({
  providers: [ServiceService],
  controllers: [ServiceController],
})
export class ServiceModule {}
