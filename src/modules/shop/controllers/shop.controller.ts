import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ShopService } from '../services/shop.service';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { PaginatedResultsInterceptor } from '@common/interceptors/paginated-results.interceptor';
import { PaginatedResults } from '@common/helpers/paginated-results';

@Controller('shop')
export class ShopController {
  constructor(private service: ShopService) {}

  @Post()
  async create(@Body() createShopRequest: CreateShopRequest): Promise<ShopDto> {
    return this.service.create(createShopRequest);
  }

  @Get()
  @UseInterceptors(new PaginatedResultsInterceptor())
  async findAll(): Promise<PaginatedResults<ShopDto[]>> {
    return this.service.findAll();
  }

  @Get(':id')
  @UseInterceptors(new PaginatedResultsInterceptor())
  async findById(@Param('id', ParseUUIDPipe) shopId: UUID): Promise<ShopDto> {
    return this.service.findById(shopId);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() updateShopRequest: UpdateShopRequest,
  ): Promise<ShopDto> {
    return this.service.update(id, updateShopRequest);
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.service.deleteShop(id);
  }
}
