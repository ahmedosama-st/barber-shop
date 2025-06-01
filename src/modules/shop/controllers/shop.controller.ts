import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ShopService } from '../services/shop.service';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';

@Controller('shops')
export class ShopController {
  constructor(private service: ShopService) {}

  @Post()
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.CREATED, type: ShopDto })
  @ApiBearerAuth()
  async create(@Body() createShopRequest: CreateShopRequest): Promise<ShopDto> {
    return this.service.create(createShopRequest);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: [ShopDto] })
  @ApiBearerAuth()
  async findAll(): Promise<ShopDto[]> {
    return this.service.findAll();
  }

  @Patch(':id')
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.OK, type: ShopDto })
  @ApiBearerAuth()
  @Roles(RolesEnum.Admin, RolesEnum.Manager, RolesEnum.Owner)
  async update(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() updateShopRequest: UpdateShopRequest,
  ): Promise<ShopDto> {
    return this.service.update(id, updateShopRequest);
  }

  @Delete(':id')
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.NO_CONTENT })
  @ApiBearerAuth()
  @Roles(RolesEnum.Admin, RolesEnum.Manager, RolesEnum.Owner)
  async delete(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.service.deleteShop(id);
  }
}
