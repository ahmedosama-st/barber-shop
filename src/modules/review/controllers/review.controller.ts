import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ReviewService } from '@modules/review/service/review.service';
import { CreateReviewRequest } from '@modules/review/requests/create-review.request.';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get('/')
  async getReviews(@UserId() userId: UUID) {
    return this.reviewService.getUserPendingReviews(userId);
  }

  @Post('/')
  async createReview(
    @UserId() userId: UUID,
    @Body() createReviewRequest: CreateReviewRequest,
  ) {
    return this.reviewService.createReview(userId, createReviewRequest);
  }

  @Get('/branch/:branchId')
  async getBranchReviews(@Param('branchId', ParseUUIDPipe) barberId: UUID) {
    return this.reviewService.getBranchReviews(barberId);
  }

  @Get('/barber/:barberId')
  async getBarberReviews(@Param('barberId', ParseUUIDPipe) barberId: UUID) {
    return this.reviewService.getBarberReviews(barberId);
  }

  @Post('/:reviewId/dismiss')
  async dismissReview(
    @UserId() userId: UUID,
    @Param('reviewId', ParseUUIDPipe) reviewId: UUID,
  ) {
    return this.reviewService.dismissReview(userId, reviewId);
  }
}
