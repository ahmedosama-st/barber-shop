import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateShopDto } from '../dto/createShop.dto';
import { ShopService } from '../services/shop.service';
import { UpdateShopDto } from '../dto/updateShop.dto';
import { Shop } from '../entities/shop.entity';

@Controller('api/shop')
export class ShopController {
  constructor(private service: ShopService) {}

  @Post()
  async create(@Body() _createShopDto: CreateShopDto): Promise<Shop> {
    return this.service.createShop(_createShopDto);
  }

  @Get()
  async findAll(): Promise<Shop[]> {
    return this.service.findAllShops();
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() _updateShopDto: UpdateShopDto,
  ): Promise<Shop> {
    return this.service.updateShop(id, _updateShopDto);
  }

  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.service.deleteShop(id);
  }
}
