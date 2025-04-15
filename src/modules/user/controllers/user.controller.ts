import {
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { UserService } from '@modules/user/services/user.service';
import { UUID } from '@common/types/uuid.type';
import { UserId } from '@/decorators/user-id.decorator';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiResponse,
} from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { UserDto } from '@modules/user/dto/user.dto';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('/branches/:branchId')
  @ApiNoContentResponse({
    description: 'Add branch to favorites',
  })
  @ApiBearerAuth()
  async toggleFavoriteBranch(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId: UUID,
  ) {
    return this.userService.toggleFavoriteBranch(userId, branchId);
  }

  @Get('/branches/favorites')
  @ApiResponse({
    type: [BranchDto],
    description: 'List of all the branches marked as favorite by the user',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    description: 'Unauthorized',
    status: HttpStatus.UNAUTHORIZED,
  })
  @ApiBearerAuth()
  async getFavoriteBranches(@UserId() userId: UUID) {
    return this.userService.getFavoriteBranches(userId);
  }

  @Get('me')
  @ApiResponse({
    type: UserDto,
    description: 'Returns current user details',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    description: 'Unauthorized',
    status: HttpStatus.UNAUTHORIZED,
  })
  @ApiBearerAuth()
  async me(@UserId() userId: UUID) {
    return this.userService.findById(userId);
  }

  @Get('me/vouchers')
  @Roles(RolesEnum.Customer)
  async getUserVouchers(@UserId() userId: UUID) {
    return this.userService.getUserVouchers(userId);
  }
}
