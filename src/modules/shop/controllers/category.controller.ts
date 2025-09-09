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
import { CategoryService } from '../services/category.service';
import { CategoryDto } from '@modules/shop/dtos/category.dto';
import { UUID } from '@common/types/uuid.type';
import { CreateCategoryRequest } from '@modules/shop/requests/create-category.request';
import { UpdateCategoryRequest } from '@modules/shop/requests/update-category.request';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { User } from '@/decorators/current-user.decorator';
import { UserDto } from '@modules/user/dto/user.dto';

@ApiTags('Categories')
@Controller('categories')
export class CategoryController {
  constructor(private service: CategoryService) {}

  @Post()
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.CREATED, type: CategoryDto })
  @ApiBearerAuth()
  async create(@Body() createCategoryRequest: CreateCategoryRequest): Promise<CategoryDto> {
    return this.service.create(createCategoryRequest);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: [CategoryDto] })
  @ApiBearerAuth()
  async findAll(@User() user: UserDto): Promise<CategoryDto[]> {
    const isAdmin = user.role === RolesEnum.Admin;
    return this.service.findAll(isAdmin);
  }

  @Get(':id')
  @ApiResponse({ status: HttpStatus.OK, type: CategoryDto })
  @ApiBearerAuth()
  async findById(@Param('id', ParseUUIDPipe) id: UUID): Promise<CategoryDto> {
    return this.service.findById(id);
  }

  @Patch(':id')
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.OK, type: CategoryDto })
  @ApiBearerAuth()
  async update(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() updateCategoryRequest: UpdateCategoryRequest,
  ): Promise<CategoryDto> {
    return this.service.update(id, updateCategoryRequest);
  }

  @Delete(':id')
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.NO_CONTENT })
  @ApiBearerAuth()
  async delete(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.service.delete(id);
  }

  @Patch(':id/toggle-active')
  @Roles(RolesEnum.Admin)
  @ApiResponse({ status: HttpStatus.OK, type: CategoryDto })
  @ApiBearerAuth()
  async toggleActive(@Param('id', ParseUUIDPipe) id: UUID): Promise<CategoryDto> {
    return this.service.toggleActive(id);
  }
}