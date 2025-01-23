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
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ShopService } from '../services/shop.service';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { FilterShopsRequest } from '@modules/shop/requests/filter-shops.request';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ShopBranchDto } from '@modules/shop/dtos/shop-branch.dto';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { PaginatedResultsInterceptor } from '@common/interceptors/paginated-results.interceptor';

@Controller('shops')
export class ShopController {
  constructor(private service: ShopService) {}

  @Post()
  @ApiResponse({ status: HttpStatus.CREATED, type: ShopDto })
  @ApiBearerAuth()
  async create(@Body() createShopRequest: CreateShopRequest): Promise<ShopDto> {
    return this.service.create(createShopRequest);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: ShopDto, isArray: true })
  @ApiBearerAuth()
  @UseInterceptors(new PaginatedResultsInterceptor())
  async findAll(
    @Query() filters: FilterShopsRequest,
    @Query('limit', new ValidateLimitParameter()) limit = 10,
    @Query('offset', new ValidateOffsetParameter()) offset = 0,
  ): Promise<PaginatedResults<ShopBranchDto>> {
    return this.service.findAll(limit, offset, filters);
  }

  @Patch(':id')
  @ApiResponse({ status: HttpStatus.OK, type: ShopDto })
  @ApiBearerAuth()
  async update(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() updateShopRequest: UpdateShopRequest,
  ): Promise<ShopDto> {
    return this.service.update(id, updateShopRequest);
  }

  @Delete(':id')
  @ApiResponse({ status: HttpStatus.NO_CONTENT })
  @ApiBearerAuth()
  async delete(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.service.deleteShop(id);
  }
}
