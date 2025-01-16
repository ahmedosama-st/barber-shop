import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ShopService } from '../services/shop.service';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { FilterShopsRequest } from '@modules/shop/requests/filter-shops.request';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';

@Controller('shops')
export class ShopController {
  constructor(private service: ShopService) {}

  @Post()
  async create(@Body() createShopRequest: CreateShopRequest): Promise<ShopDto> {
    return this.service.create(createShopRequest);
  }

  @Get()
  async findAll(
    @Query() filters: FilterShopsRequest,
    @Query('limit', new ValidateLimitParameter()) limit = 10,
    @Query('offset', new ValidateOffsetParameter()) offset = 0,
  ): Promise<any> {
    return this.service.findAll(limit, offset, filters);
  }

  @Get(':id')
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
