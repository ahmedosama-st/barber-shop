import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { UserService } from '@modules/user/services/user.service';
import { UUID } from '@common/types/uuid.type';
import { UserId } from '@/decorators/user-id.decorator';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('/branches/:branchId')
  async addBranchToFavorites(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId: UUID,
  ) {
    return this.userService.addBranchToFavorites(userId, branchId);
  }

  @Delete('/branches/:branchId')
  async removeBranchFromFavorites(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId: UUID,
  ) {
    return this.userService.removeBranchFromFavorites(userId, branchId);
  }

  @Get('/branches/favorites')
  async getFavoriteBranches(@UserId() userId: UUID) {
    return this.userService.getFavoriteBranches(userId);
  }
}
