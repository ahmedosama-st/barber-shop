import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { FindOneOptions, In, Like, Not, Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { UserDto } from '@modules/user/dto/user.dto';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { Collection } from '@common/helpers/collection';
import { LoggerService } from '@common/logger.service';
import { UpdateUserRequest } from '@modules/auth/requests/update-user.request';
import { UUID } from '@common/types/uuid.type';
import { BranchService } from '@modules/branch/services/branch.service';
import { ShopService } from '@modules/shop/services/shop.service';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ClassTransformOptions, plainToInstance } from 'class-transformer';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { DeviceTokenMapper } from '@modules/user/mappers/device-token.mapper';
import { RolesEnum } from '@common/enums/roles.enum';
import { GetUsersQueryDto } from '@modules/user/dto/get-users-query.dto';
import { UpdateManagerOwnerRequest } from '@modules/user/requests/update-manager-owner.request';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    protected readonly userRepository: Repository<UserEntity>,
    protected readonly logger: LoggerService,
    protected readonly branchService: BranchService,
    protected readonly shopService: ShopService,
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

  async create(
    createUserRequest: CreateUserRequest,
    pictureUrl: string | null,
    role?: RolesEnum,
  ): Promise<UserDto> {
    let hashedPassword;
    if (createUserRequest.password) {
      hashedPassword = await bcrypt.hash(createUserRequest.password, 10);
    }

    const referralCode = await this.generateUniqueReferralCode();

    let referredBy = null;
    if (createUserRequest.referralCode) {
      referredBy = await this.userRepository.findOne({
        where: { referralCode: createUserRequest.referralCode },
      });
      if (!referredBy) {
        throw new NotFoundException('Invalid referral code');
      }
    }

    const entity = UserMapper.toEntity({
      ...createUserRequest,
      pictureUrl,
      password: hashedPassword || null,
      isActive: false,
      role: role || RolesEnum.Customer,
      referralCode: referralCode,
      referredBy: referredBy,
    });
    const createdEntity = await this.userRepository.save(entity);
    await this.pointsRepository.save(entity.points);
    await this.tokensRepository.save(entity.deviceTokens);
    const user = plainToInstance(UserDto, createdEntity);
    this.logger.log('User created successfully', user);
    return { ...user, id: createdEntity.id };
  }

  async createOwnerOrManager(
    createUserRequest: CreateUserRequest,
    pictureUrl: string | null,
    role: RolesEnum.Owner | RolesEnum.Manager,
    shopId: UUID,
  ): Promise<UserDto> {
    const shop = await this.shopService.findById(shopId);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    const existingEmailUser = await this.userRepository.findOne({
      where: { email: createUserRequest.email },
    });

    if (existingEmailUser) {
      throw new BadRequestException('A user with this email already exists');
    }

    const existingUser = await this.userRepository.findOne({
      where: {
        shop: { id: shopId },
        role: role,
      },
    });

    if (existingUser) {
      const roleText = role === RolesEnum.Owner ? 'owner' : 'manager';
      throw new BadRequestException(`This shop already has an ${roleText}`);
    }

    let hashedPassword;
    if (createUserRequest.password) {
      hashedPassword = await bcrypt.hash(createUserRequest.password, 10);
    }

    const referralCode = await this.generateUniqueReferralCode();

    let referredBy = null;
    if (createUserRequest.referralCode) {
      referredBy = await this.userRepository.findOne({
        where: { referralCode: createUserRequest.referralCode },
      });
      if (!referredBy) {
        throw new NotFoundException('Invalid referral code');
      }
    }

    const entity = UserMapper.toEntity({
      ...createUserRequest,
      pictureUrl,
      password: hashedPassword || null,
      isActive: true,
      role: role,
      referralCode: referralCode,
      referredBy: referredBy,
      shop: { id: shopId } as any,
    });

    const createdEntity = await this.userRepository.save(entity);
    await this.pointsRepository.save(entity.points);
    await this.tokensRepository.save(entity.deviceTokens);
    const user = plainToInstance(UserDto, createdEntity);
    this.logger.log('Owner/Manager created successfully', user);
    return { ...user, id: createdEntity.id };
  }

  async createUserDeviceTokens(
    user: UserEntity,
    createUserRequest: CreateUserRequest,
  ) {
    const userDeviceTokens: UserDeviceTokenEntity[] = [];

    if (createUserRequest.deviceToken) {
      const existingGuestToken = await this.tokensRepository.findOne({
        where: { token: createUserRequest.deviceToken, guestId: Not(null) },
      });

      if (existingGuestToken) {
        existingGuestToken.guestId = null;
        existingGuestToken.user = { id: user.id } as UserEntity;

        userDeviceTokens.push(existingGuestToken);
      } else {
        const newDeviceToken = DeviceTokenMapper.toEntity({
          token: createUserRequest.deviceToken,
          user: { id: user.id } as UserDto,
        }) as UserDeviceTokenEntity;

        userDeviceTokens.push(newDeviceToken);
      }
    }

    user.deviceTokens.push(...userDeviceTokens);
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

  async getManagersAndOwners(query: GetUsersQueryDto): Promise<UserDto[]> {
    const whereConditions: any = {
      role: In([RolesEnum.Manager, RolesEnum.Owner]),
    };

    if (query.name) {
      whereConditions.username = Like(`%${query.name}%`);
    }

    if (query.role) {
      whereConditions.role = query.role;
    }

    if (query.shopId) {
      whereConditions.shop = { id: query.shopId };
    }

    const users = await this.userRepository.find({
      where: whereConditions,
      relations: ['shop'],
      order: {
        createdAt: 'DESC',
      },
    });

    return users.map((user) =>
      plainToInstance(UserDto, user, { groups: ['admin'] }),
    );
  }

  async updateManagerOrOwner(
    userId: UUID,
    updateRequest: UpdateManagerOwnerRequest,
  ): Promise<UserDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['shop'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (![RolesEnum.Manager, RolesEnum.Owner].includes(user.role)) {
      throw new BadRequestException('User is not a manager or owner');
    }

    if (updateRequest.shopId) {
      const shop = await this.shopService.findById(updateRequest.shopId);
      if (!shop) {
        throw new NotFoundException('Shop not found');
      }
    }

    const updateData: any = {};

    if (updateRequest.email !== undefined)
      updateData.email = updateRequest.email;
    if (updateRequest.username !== undefined)
      updateData.username = updateRequest.username;
    if (updateRequest.phoneNumber !== undefined)
      updateData.phoneNumber = updateRequest.phoneNumber;
    if (updateRequest.countryCode !== undefined)
      updateData.countryCode = updateRequest.countryCode;
    if (updateRequest.role !== undefined) updateData.role = updateRequest.role;
    if (updateRequest.isActive !== undefined)
      updateData.isActive = updateRequest.isActive;
    if (updateRequest.pictureUrl !== undefined)
      updateData.pictureUrl = updateRequest.pictureUrl;
    if (updateRequest.shopId !== undefined)
      updateData.shop = { id: updateRequest.shopId };

    await this.userRepository.save({
      ...user,
      ...updateData,
    });

    const updatedUser = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['shop'],
    });

    return plainToInstance(UserDto, updatedUser, { groups: ['admin'] });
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

  private async generateUniqueReferralCode(): Promise<string> {
    let referralCode: string;
    let isUnique = false;

    while (!isUnique) {
      const randomString = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();
      referralCode = `sure-${randomString}`;

      const existingUser = await this.userRepository.findOne({
        where: { referralCode: referralCode },
      });

      if (!existingUser) {
        isUnique = true;
      }
    }

    return referralCode;
  }
}
