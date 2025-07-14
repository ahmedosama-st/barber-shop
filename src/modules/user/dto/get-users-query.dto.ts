import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';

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
}