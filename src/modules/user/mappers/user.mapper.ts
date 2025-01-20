import { Mapper } from '@common/database/contracts/mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { UserDto } from '@modules/user/dto/user.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';

export class UserMapper extends Mapper<UserEntity, UserDto> {
  constructor(protected readonly branchMapper: BranchMapper) {
    super();
  }

  entityToDto(entity: UserEntity): UserDto {
    return {
      countryCode: entity.countryCode,
      isActive: entity.isActive,
      phoneNumber: entity.phoneNumber,
      username: entity.username,
      password: entity.password,
      id: entity.id,
      email: entity.email,
      role: entity.role,
      resetTokenPassword: entity.resetTokenPassword,
      resetTokenExpirationPassword: entity.resetTokenExpirationPassword,
    };
  }

  dtoToEntity(dto: UserDto): Partial<UserEntity> {
    const entity = new UserEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.countryCode = dto.countryCode;
    entity.isActive = dto.isActive ?? false;
    entity.phoneNumber = dto.phoneNumber;
    entity.password = dto.password;
    entity.username = dto.username;
    entity.email = dto.email;
    entity.role = dto.role;
    entity.resetTokenPassword = dto.resetTokenPassword;
    entity.resetTokenExpirationPassword = dto.resetTokenExpirationPassword;

    return entity;
  }
}
