import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { FindOneOptions, Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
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
import { ClassTransformOptions, plainToInstance } from 'class-transformer';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { DeviceTokenMapper } from '@modules/user/mappers/device-token.mapper';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly userRepository: Repository<UserEntity>,
    protected readonly logger: LoggerService,
    protected readonly branchService: BranchService,
    @InjectRepository(PointsEntity)
    protected readonly pointsRepository: Repository<PointsEntity>,
    @InjectRepository(UserDeviceTokenEntity)
    protected readonly tokensRepository: Repository<UserDeviceTokenEntity>,
  ) {}

  async findOneBy(
    query: FindOneOptions,
    mapOptions?: ClassTransformOptions,
  ): Promise<UserDto> {
    const user = await this.userRepository.findOne(query);

    if (!user) {
      return null;
    }

    return plainToInstance(UserDto, user, mapOptions);
  }

  async create(createUserRequest: CreateUserRequest): Promise<UserDto> {
    const hashedPassword = await bcrypt.hash(createUserRequest.password, 10);

    const entity = UserMapper.toEntity({
      ...createUserRequest,
      password: hashedPassword,
      isActive: false,
    });

    if (createUserRequest.deviceToken)
      entity.deviceTokens.push(
        DeviceTokenMapper.toEntity({
          token: createUserRequest.deviceToken,
          user: { id: entity.id } as UserDto,
        }) as UserDeviceTokenEntity,
      );

    const createdEntity = await this.userRepository.save(entity);
    await this.pointsRepository.save(entity.points);
    await this.tokensRepository.save(entity.deviceTokens);
    const user = plainToInstance(UserDto, createdEntity);
    this.logger.log('User created successfully', user);
    return user;
  }

  async update(
    userId: UUID,
    updateUserRequest: Partial<UpdateUserRequest>,
  ): Promise<UserDto> {
    const entity = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!entity) {
      return null;
    }

    const updatedEntity = await this.userRepository.save({
      ...entity,
      ...updateUserRequest,
    });

    return plainToInstance(UserDto, updatedEntity);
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
      const branchDto = plainToInstance(BranchDto, branchEntity);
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

    const branchEntity = BranchMapper.toEntity(branch);
    user.favoriteBranches.push(branchEntity as BranchEntity);
    await this.userRepository.save(user);
  }

  async findById(userId: UUID, mapOptions?: object) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['points'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return plainToInstance(UserDto, user, mapOptions);
  }

  async addDeviceToken(id: UUID, deviceToken: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['deviceTokens'],
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const token = DeviceTokenMapper.toEntity({
      token: deviceToken,
      user: { id } as UserDto,
    }) as UserDeviceTokenEntity;

    user.deviceTokens.push(token);

    await this.tokensRepository.save(token);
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
