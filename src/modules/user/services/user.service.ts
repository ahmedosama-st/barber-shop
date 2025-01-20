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
    protected readonly repository: Repository<UserEntity>,
    protected readonly userMapper: UserMapper,
    protected readonly logger: LoggerService,
    protected readonly branchService: BranchService,
    protected readonly branchMapper: BranchMapper,
  ) {}

  async findBy(query: FindManyOptions): Promise<PaginatedResults<UserDto[]>> {
    const users = await this.repository.find(query);

    return PaginatedResults.from(
      users.map(this.userMapper.entityToDto.bind(this.userMapper)),
    );
  }

  async findOneBy(query: FindOneOptions): Promise<UserDto> {
    const user = await this.repository.findOne(query);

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
    const createdEntity = await this.repository.save(entity);
    this.logger.log('User created successfully', createdEntity);

    return Collection.from(this.userMapper.entityToDto(createdEntity))
      .without(['password'])
      .fold();
  }

  async update(
    updateUserRequest: Partial<UpdateUserRequest>,
  ): Promise<UserDto> {
    const entity = await this.repository.findOne({
      where: { id: updateUserRequest.id },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.repository.save({
      ...entity,
      ...updateUserRequest,
    });

    return this.userMapper.entityToDto(updatedEntity);
  }

  async getFavoriteBranches(userId: UUID): Promise<BranchDto[]> {
    const user = await this.repository.findOne({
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
        .without(['services', 'workingHours'])
        .fold();
    });
  }

  async addBranchToFavorites(userId: UUID, branchId: UUID) {
    const branch = await this.branchService.findById(branchId);
    const user = await this.getUser(userId);

    if (this.branchExists(user.favoriteBranches, branchId)) {
      throw new BadRequestException('Branch already exists in favorites');
    }

    const branchEntity = this.branchMapper.dtoToEntity(branch);
    user.favoriteBranches.push(branchEntity as BranchEntity);
    return this.saveAndFold(user);
  }

  async removeBranchFromFavorites(userId: UUID, branchId: UUID) {
    const user = await this.getUser(userId);

    const existingBranchIndex = this.branchIndex(
      user.favoriteBranches,
      branchId,
    );
    if (existingBranchIndex === -1) {
      throw new BadRequestException("Branch doesn't exist");
    }

    user.favoriteBranches.splice(existingBranchIndex, 1);
    return this.saveAndFold(user);
  }

  private async getUser(userId: UUID) {
    const user = await this.repository.findOne({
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

  private branchExists(branches: BranchEntity[], branchId: UUID) {
    return branches.find((b) => b.id === branchId);
  }

  private branchIndex(branches: BranchEntity[], branchId: UUID) {
    return branches.findIndex((b) => b.id === branchId);
  }

  private async saveAndFold(user) {
    await this.repository.save(user);

    return user.favoriteBranches.map((branchEntity: BranchEntity) => {
      const branchDto = this.branchMapper.entityToDto(branchEntity);
      return Collection.from(branchDto)
        .without(['services', 'workingHours'])
        .fold();
    });
  }
}
