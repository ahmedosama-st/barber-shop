import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';

export class GetUsersQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by user name (partial match)',
    example: 'John',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Filter by user role',
    enum: [RolesEnum.Owner, RolesEnum.Manager],
    example: RolesEnum.Owner,
  })
  @IsOptional()
  @IsEnum([RolesEnum.Owner, RolesEnum.Manager], {
    message: 'Role must be either Owner or Manager',
  })
  role?: RolesEnum.Owner | RolesEnum.Manager;

  @ApiPropertyOptional({
    description: 'Filter by shop ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  shopId?: UUID;
}
