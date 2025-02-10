import { Module } from '@nestjs/common';
import { ServiceService } from './services/service.service';
import { ServiceController } from './controllers/service.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([ServiceEntity])],
  providers: [ServiceService, ServiceMapper],
  controllers: [ServiceController],
  exports: [ServiceService, ServiceMapper],
})
export class ServiceModule {}
