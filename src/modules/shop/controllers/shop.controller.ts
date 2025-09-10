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
import { ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { CompanyProfileDto } from '@modules/shop/dtos/company-profile.dto';
import { UserId } from '@/decorators/user-id.decorator';
import { Query } from '@nestjs/common';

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

  @Get('owner/company-profile')
  @Roles(RolesEnum.Owner, RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.OK, type: CompanyProfileDto })
  @ApiQuery({
    name: 'owner_id',
    required: false,
    type: String,
    description: 'Optional owner ID, defaults to authenticated user',
  })
  @ApiBearerAuth()
  async getCompanyProfile(
    @UserId() currentUserId: UUID,
    @Query('owner_id') ownerId?: UUID,
  ): Promise<CompanyProfileDto> {
    // If owner_id is provided and user is admin, use it; otherwise use current user
    const targetOwnerId = ownerId && currentUserId ? ownerId : currentUserId;
    return this.service.getCompanyProfile(targetOwnerId);
  }
}
