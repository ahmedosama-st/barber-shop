import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { ServiceService } from '@modules/service/services/service.service';
import { UUID } from '@common/types/uuid.type';
import { UpdateServiceRequest } from '@modules/service/requests/update-service.request';
import { FilterServiceRequest } from '@modules/service/requests/filter-service.request';

@ApiTags('Services')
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
  @ApiOperation({
    summary: 'Get all services with optional filters',
    description:
      'Retrieve all services with optional filtering by name, price range, and duration range',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    description: 'Filter by service name (partial match)',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    description: 'Minimum price filter',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    description: 'Maximum price filter',
  })
  @ApiQuery({
    name: 'minDuration',
    required: false,
    description: 'Minimum duration filter in minutes',
  })
  @ApiQuery({
    name: 'maxDuration',
    required: false,
    description: 'Maximum duration filter in minutes',
  })
  @ApiResponse({ status: 200, description: 'Services retrieved successfully' })
  @ApiResponse({ status: 404, description: 'No services found' })
  async findAll(@Query() filters: FilterServiceRequest) {
    return this.serviceService.findAll(filters);
  }
}
