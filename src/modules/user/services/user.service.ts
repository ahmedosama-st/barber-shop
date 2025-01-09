import { Injectable } from '@nestjs/common';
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

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly repository: Repository<UserEntity>,
    protected readonly userMapper: UserMapper,
    protected readonly logger: LoggerService,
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
}
