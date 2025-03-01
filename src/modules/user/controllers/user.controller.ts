import { Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { UserService } from '@modules/user/services/user.service';
import { UUID } from '@common/types/uuid.type';
import { UserId } from '@/decorators/user-id.decorator';
import { ApiBearerAuth, ApiNoContentResponse } from '@nestjs/swagger';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('/branches/:branchId')
  @ApiNoContentResponse()
  @ApiBearerAuth()
  async toggleFavoriteBranch(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId: UUID,
  ) {
    return this.userService.toggleFavoriteBranch(userId, branchId);
  }

  @Get('/branches/favorites')
  async getFavoriteBranches(@UserId() userId: UUID) {
    return this.userService.getFavoriteBranches(userId);
  }

  @Get('me')
  async me(@UserId() userId: UUID) {
    return this.userService.findById(userId);
  }
}
