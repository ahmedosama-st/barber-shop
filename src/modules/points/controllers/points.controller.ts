import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PointsService } from '@modules/points/services/points.service';
import { RedeemPointsRequest } from '../requests/redeem-points.request';
import { RejectRedemptionRequest } from '@modules/points/requests/reject-redemption.request';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum, RolesEnum as Role } from '@common/enums/roles.enum';

@Controller('points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('/claims')
  @ApiResponse({
    status: HttpStatus.OK,
  })
  @ApiBearerAuth()
  @Roles(RolesEnum.Barber, RolesEnum.Manager)
  getFinancialClaims(@UserId() userId: UUID) {
    return this.pointsService.getUserClaims(userId);
  }

  @Post('/redeem')
  @ApiResponse({
    status: HttpStatus.CREATED,
  })
  @ApiBearerAuth()
  @Roles(RolesEnum.Barber, RolesEnum.Customer, RolesEnum.Manager)
  redeemPoints(
    @UserId() userId: UUID,
    @Body() redeemPointsRequest: RedeemPointsRequest,
  ) {
    return this.pointsService.redeemPoints(userId, redeemPointsRequest.points);
  }

  @Get('claims/review')
  @Roles(Role.Admin)
  async listClaimsForReview() {
    return this.pointsService.listClaimsForReview();
  }

  @Patch('claims/:id/approve')
  @Roles(Role.Admin)
  async approveRedemption(@Param('id', ParseUUIDPipe) id: UUID) {
    return this.pointsService.approveRedemption(id);
  }

  @Patch('claims/:id/reject')
  @Roles(Role.Admin)
  async rejectRedemption(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Body() rejectRedemptionRequest: RejectRedemptionRequest,
  ) {
    return this.pointsService.rejectRedemption(
      id,
      rejectRedemptionRequest.rejectionReason,
    );
  }
}
