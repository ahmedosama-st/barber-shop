import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { FindManyOptions, FindOneOptions, Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { UserDto } from '@modules/user/dto/user.dto';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { Collection } from '@common/helpers/collection';
import { LoggerService } from '@common/logger.service';
import { UpdateUserRequest } from '@modules/auth/requests/update-user.request';
import { UUID } from '@common/types/uuid.type';
import { BranchService } from '@modules/branch/services/branch.service';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly userRepository: Repository<UserEntity>,
    protected readonly userMapper: UserMapper,
    protected readonly logger: LoggerService,
    protected readonly branchService: BranchService,
    protected readonly branchMapper: BranchMapper,
  ) {}

  async findBy(query: FindManyOptions): Promise<PaginatedResults<UserDto[]>> {
    const users = await this.userRepository.find(query);

    return PaginatedResults.from(
      users.map(this.userMapper.entityToDto.bind(this.userMapper)),
    );
  }

  async findOneBy(query: FindOneOptions): Promise<UserDto> {
    const user = await this.userRepository.findOne(query);

    if (!user) {
      return null;
    }

    return this.userMapper.entityToDto(user);
  }

  async create(createUserRequest: CreateUserRequest): Promise<UserDto> {
    const hashedPassword = await bcrypt.hash(createUserRequest.password, 10);

    const entity = this.userMapper.dtoToEntity({
      ...createUserRequest,
      password: hashedPassword,
      isActive: false,
    });
    const createdEntity = await this.userRepository.save(entity);
    this.logger.log('User created successfully', createdEntity);

    return Collection.from(this.userMapper.entityToDto(createdEntity))
      .without(['password'])
      .fold();
  }

  async update(
    updateUserRequest: Partial<UpdateUserRequest>,
  ): Promise<UserDto> {
    const entity = await this.userRepository.findOne({
      where: { id: updateUserRequest.id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.userRepository.save({
      ...entity,
      ...updateUserRequest,
    });

    return this.userMapper.entityToDto(updatedEntity);
  }

  async getFavoriteBranches(userId: UUID): Promise<BranchDto[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: {
        favoriteBranches: {
          shop: true,
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return user.favoriteBranches.map((branchEntity: BranchEntity) => {
      const branchDto = this.branchMapper.entityToDto(branchEntity);
      return Collection.from(branchDto)
        .take([
          'shop.name',
          'id',
          'street',
          'city',
          'postalCode',
          'buildingNumber',
          'shop.rate',
        ])
        .fold();
    });
  }

  async toggleFavoriteBranch(userId: UUID, branchId: UUID) {
    const branch = await this.branchService.findById(branchId, userId);
    const user = await this.getUser(userId);

    if (user.favoriteBranches.find((b) => b.id === branchId)) {
      user.favoriteBranches = user.favoriteBranches.filter(
        (b) => b.id !== branchId,
      );
      await this.userRepository.save(user);
      return;
    }

    const branchEntity = this.branchMapper.dtoToEntity(branch);
    user.favoriteBranches.push(branchEntity as BranchEntity);
    await this.userRepository.save(user);
  }

  async findById(userId: UUID) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return this.userMapper.entityToDto(user);
  }

  private async getUser(userId: UUID) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: {
        favoriteBranches: {
          shop: true,
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return user;
  }
}
