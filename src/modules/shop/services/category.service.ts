import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoryEntity } from '../entities/category.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UUID } from '@common/types/uuid.type';
import { CreateCategoryRequest } from '@modules/shop/requests/create-category.request';
import { CategoryDto } from '@modules/shop/dtos/category.dto';
import { UpdateCategoryRequest } from '@modules/shop/requests/update-category.request';
import { plainToInstance } from 'class-transformer';
import { LoggerService } from '@common/logger.service';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
    private readonly logger: LoggerService,
  ) {}

  async create(
    createCategoryRequest: CreateCategoryRequest,
  ): Promise<CategoryDto> {
    const preExist = await this.categoryRepository.findOneBy({
      name: createCategoryRequest.name,
    });

    if (preExist) {
      throw new ConflictException('This category already exists');
    }

    const entity = this.categoryRepository.create(createCategoryRequest);
    const createdEntity = await this.categoryRepository.save(entity);

    return plainToInstance(CategoryDto, createdEntity, {
      excludeExtraneousValues: true,
    });
  }

  async findById(id: UUID): Promise<CategoryDto> {
    const entity = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    return plainToInstance(CategoryDto, entity);
  }

  async findAll(isAdmin: boolean = false): Promise<CategoryDto[]> {
    const whereCondition = isAdmin ? {} : { isActive: true };
    
    const entities = await this.categoryRepository.find({
      where: whereCondition,
      order: { name: 'ASC' },
    });

    return plainToInstance(CategoryDto, entities, {
      excludeExtraneousValues: true,
    });
  }

  async update(
    id: UUID,
    updateCategoryRequest: UpdateCategoryRequest,
  ): Promise<CategoryDto> {
    const entity = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    // Check if name already exists (excluding current category)
    if (updateCategoryRequest.name) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { name: updateCategoryRequest.name },
      });

      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException('Category name already exists');
      }
    }

    await this.categoryRepository.update(id, updateCategoryRequest);

    return await this.findById(id);
  }

  async delete(id: UUID): Promise<void> {
    const entity = await this.categoryRepository.findOne({
      where: { id },
      relations: ['shops'],
    });

    if (!entity) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    if (entity.shops && entity.shops.length > 0) {
      throw new ConflictException(
        'Cannot delete category that has associated shops',
      );
    }

    await this.categoryRepository.delete(id);
  }

  async toggleActive(id: UUID): Promise<CategoryDto> {
    const entity = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`Category with id "${id}" not found`);
    }

    await this.categoryRepository.update(id, { isActive: !entity.isActive });

    return await this.findById(id);
  }
}