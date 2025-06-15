import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { ServiceService } from '@modules/service/services/service.service';
import { UUID } from '@common/types/uuid.type';
import { UpdateServiceRequest } from '@modules/service/requests/update-service.request';

@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  async create(@Body() createServiceRequest: CreateServiceRequest) {
    return this.serviceService.create(createServiceRequest);
  }

  @Patch(':serviceId')
  async update(
    @Param('serviceId') serviceId: UUID,
    @Body() updateServiceRequest: UpdateServiceRequest,
  ) {
    return this.serviceService.update(serviceId, updateServiceRequest);
  }

  @Delete(':serviceId')
  async delete(@Param('serviceId') serviceId: UUID) {
    return this.serviceService.delete(serviceId);
  }

  @Get(':serviceId')
  async findById(@Param('serviceId') serviceId: UUID) {
    return this.serviceService.findById(serviceId);
  }

  @Get()
  async findAll() {
    return this.serviceService.findAll();
  }
}
