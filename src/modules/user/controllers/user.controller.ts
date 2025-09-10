import {
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Body,
  Query,
} from '@nestjs/common';
import { UserService } from '@modules/user/services/user.service';
import { UUID } from '@common/types/uuid.type';
import { UserId } from '@/decorators/user-id.decorator';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { UserDto } from '@modules/user/dto/user.dto';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { CreateOwnerManagerRequest } from '@modules/user/requests/create-owner-manager.request';
import { UpdateManagerOwnerRequest } from '@modules/user/requests/update-manager-owner.request';
import { GetUsersQueryDto } from '@modules/user/dto/get-users-query.dto';
import { RolesEnum } from '@common/enums/roles.enum';
import { Roles } from '@/decorators/roles.decorator';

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

  @Post('admin')
  @Roles(RolesEnum.Admin) // Only existing admins can create new admins
  @ApiBearerAuth()
  async createAdmin(@Body() createUserRequest: CreateUserRequest) {
    return this.userService.create(
      createUserRequest,
      null, // no picture
      RolesEnum.Admin, // specify admin role
    );
  }

  @Post('managers-owners')
  @ApiOperation({
    summary: 'Create Owner or Manager User',
    description:
      'Creates a new user with Owner or Manager role. Only existing admins can use this endpoint.',
  })
  @ApiResponse({
    type: UserDto,
    description: 'User created successfully',
    status: HttpStatus.CREATED,
  })
  @ApiResponse({
    description: 'Unauthorized - Admin role required',
    status: HttpStatus.UNAUTHORIZED,
  })
  @ApiResponse({
    description: 'Forbidden - Insufficient permissions',
    status: HttpStatus.FORBIDDEN,
  })
  @Roles(RolesEnum.Admin) // Only existing admins can create owners and managers
  @ApiBearerAuth()
  async createOwnerOrManager(
    @Body() createUserRequest: CreateOwnerManagerRequest,
  ) {
    const { role, shopId, ...userRequest } = createUserRequest;
    return this.userService.createOwnerOrManager(
      userRequest,
      null, // no picture
      role, // specify owner or manager role
      shopId, // shop to assign to
    );
  }

  @Get('managers-owners')
  @ApiOperation({
    summary: 'Get Managers and Owners',
    description:
      'Retrieves all users with Manager or Owner roles. Only existing admins can use this endpoint. Supports filtering by name and role.',
  })
  @ApiResponse({
    type: [UserDto],
    description: 'List of managers and owners',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    description: 'Unauthorized - Admin role required',
    status: HttpStatus.UNAUTHORIZED,
  })
  @ApiResponse({
    description: 'Forbidden - Insufficient permissions',
    status: HttpStatus.FORBIDDEN,
  })
  @Roles(RolesEnum.Admin) // Only existing admins can access this endpoint
  @ApiBearerAuth()
  async getManagersAndOwners(@Query() query: GetUsersQueryDto) {
    return this.userService.getManagersAndOwners(query);
  }

  @Put('managers-owners/:id')
  @ApiOperation({
    summary: 'Update Manager or Owner User',
    description:
      'Updates an existing user with Manager or Owner role. Only existing admins can use this endpoint. Password updates are not allowed through this endpoint.',
  })
  @ApiResponse({
    type: UserDto,
    description: 'User updated successfully',
    status: HttpStatus.OK,
  })
  @ApiResponse({
    description: 'User not found',
    status: HttpStatus.NOT_FOUND,
  })
  @ApiResponse({
    description: 'Unauthorized - Admin role required',
    status: HttpStatus.UNAUTHORIZED,
  })
  @ApiResponse({
    description: 'Forbidden - Insufficient permissions',
    status: HttpStatus.FORBIDDEN,
  })
  @ApiResponse({
    description: 'Bad Request - User is not a manager or owner',
    status: HttpStatus.BAD_REQUEST,
  })
  @Roles(RolesEnum.Admin) // Only existing admins can update managers and owners
  @ApiBearerAuth()
  async updateManagerOrOwner(
    @Param('id', ParseUUIDPipe) userId: UUID,
    @Body() updateRequest: UpdateManagerOwnerRequest,
  ) {
    return this.userService.updateManagerOrOwner(userId, updateRequest);
  }
}
