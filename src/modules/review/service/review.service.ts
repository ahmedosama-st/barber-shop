import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { chain, isEmpty, omit } from 'lodash';
import { GetUserPendingReviewsResponse } from '@modules/review/responses/get-reviews.response';
import { plainToInstance } from 'class-transformer';
import { ReviewDto } from '@modules/review/dtos/review.dto';
import { CreateReviewRequest } from '@modules/review/requests/create-review.request.';
import { BarberService } from '@modules/barber/services/barber.service';
import { BookingService } from '@modules/booking/services/booking.service';
import { BranchService } from '@modules/branch/services/branch.service';
import { ReviewMapper } from '@modules/review/mappers/review.mapper';
import { UserService } from '@modules/user/services/user.service';
import { Roles } from '@common/enums/roles.enum';
import { ReviewStatusEnum } from '@modules/review/enums/review-status.enum';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ReviewCreatedEvent } from '@modules/review/events/review-created.event';
import { LoggerService } from '@common/logger.service';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    private readonly barberService: BarberService,
    private readonly bookingService: BookingService,
    private readonly branchService: BranchService,
    private readonly userService: UserService,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  async getUserPendingReviews(
    userId: UUID,
  ): Promise<GetUserPendingReviewsResponse> {
    const reviews = await this.reviewRepository.find({
      where: { user: { id: userId }, status: ReviewStatusEnum.Pending },
    });

    if (isEmpty(reviews)) {
      return { Pending: [] };
    }

    return chain(reviews)
      .map((review) =>
        plainToInstance(ReviewDto, review, { exposeUnsetFields: false }),
      )
      .groupBy((review) => review.status)
      .mapValues((group) =>
        group.map((review) => ({
          ...omit(review, 'status'),
        })),
      )
      .value() as GetUserPendingReviewsResponse;
  }

  async createReview(
    userId: UUID,
    createReviewRequest: CreateReviewRequest,
  ): Promise<ReviewDto> {
    return this.reviewRepository.manager.transaction(async (manager) => {
      const [barber, booking, branch, user] = await Promise.all([
        this.barberService.findOneBy({
          where: { id: createReviewRequest.barberId },
          relations: ['user'],
        }),
        this.bookingService.findById(createReviewRequest.bookingId),
        this.branchService.findById(createReviewRequest.branchId, userId),
        this.userService.findById(userId),
      ]);

      if (booking.status !== BookingStatusEnum.Completed) {
        throw new BadRequestException('You did not attend the booking');
      }

      if (user.role === Roles.Barber) {
        throw new BadRequestException('Barber cannot review themselves');
      }

      const existingReview = await manager.findOne(ReviewEntity, {
        where: {
          booking: { id: createReviewRequest.bookingId },
          user: { id: userId },
        },
      });

      if (existingReview) {
        throw new BadRequestException('Review already exists');
      }

      const reviewEntity = ReviewMapper.toEntity({
        ...createReviewRequest,
        user,
        barber,
        booking,
        branch,
        status: ReviewStatusEnum.Filled,
      });

      const review = plainToInstance(
        ReviewDto,
        await manager.save(reviewEntity),
        { exposeUnsetFields: false },
      );

      console.log('=>(review.service.ts:114) review', review);

      // TODO: Notify barber that he received a review
      this.eventEmitter.emit(
        'review.created',
        new ReviewCreatedEvent(barber.id, branch.id, review),
      );

      return review;
    });
  }

  async calculateAvgRatingForBarber(barberId: UUID) {
    const { avgBarberRating } = await this.reviewRepository
      .createQueryBuilder('review')
      .select('COALESCE(AVG(review.barber_rating), 0)', 'avgBarberRating')
      .where('review.barber_id = :barberId', { barberId })
      .getRawOne();

    if (!avgBarberRating) {
      this.logger.error(
        'Failed to calculate barber rating',
        'ReviewService.calculateAvgRatingForBarber',
      );
      throw new BadRequestException('something went wrong, please try again');
    }

    return avgBarberRating;
  }

  async calculateAvgRatingForBranch(branchId: UUID) {
    const { avgBranchRating } = await this.reviewRepository
      .createQueryBuilder('review')
      .select('COALESCE(AVG(review.branch_rating), 0)', 'avgBranchRating')
      .where('review.branch_id = :branchId', { branchId })
      .getRawOne();

    if (!avgBranchRating) {
      this.logger.error(
        'Failed to calculate branch rating',
        'ReviewService.calculateAvgRatingForBranch',
      );
      throw new BadRequestException('something went wrong, please try again');
    }

    return avgBranchRating;
  }

  async getBarberReviews(barberId: UUID): Promise<[] | ReviewDto[]> {
    const reviews = await this.reviewRepository.find({
      where: { barber: { id: barberId }, status: ReviewStatusEnum.Filled },
      relations: ['user'],
      select: {
        barber_rating: true,
        barber_comment: true,
        user: {
          username: true,
        },
      },
    });

    this.logger.log(
      `Retrieved ${reviews.length} reviews for barber with id ${barberId}`,
      'ReviewService.getBarberReviews',
    );

    if (isEmpty(reviews)) {
      return [];
    }

    return reviews.map((review) =>
      plainToInstance(ReviewDto, review, { exposeUnsetFields: false }),
    );
  }
  async getBranchReviews(branchId: UUID): Promise<[] | ReviewDto[]> {
    const reviews = await this.reviewRepository.find({
      where: { branch: { id: branchId }, status: ReviewStatusEnum.Filled },
      relations: ['user'],
      select: {
        branch_rating: true,
        branch_comment: true,
        user: {
          username: true,
        },
      },
    });

    this.logger.log(
      `Retrieved ${reviews.length} reviews for branch with id ${branchId}`,
      'ReviewService.getBarberReviews',
    );

    if (isEmpty(reviews)) {
      return [];
    }

    return reviews.map((review) =>
      plainToInstance(ReviewDto, review, { exposeUnsetFields: false }),
    );
  }

  async dismissReview(userId: UUID, reviewId: UUID) {
    const review = await this.reviewRepository.findOne({
      where: {
        id: reviewId,
        user: { id: userId },
        status: ReviewStatusEnum.Pending,
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.reviewRepository.update(
      { id: reviewId },
      { status: ReviewStatusEnum.Dismissed },
    );

    this.logger.log(
      `Review with id ${reviewId} has been dismissed`,
      'ReviewService.dismissReview',
    );
  }

  async createEmptyReview(
    bookingId: UUID,
    userId: UUID,
    barberId: UUID,
    branchId: UUID,
  ) {
    const reviewEntity = await this.reviewRepository.findOne({
      where: { booking: { id: bookingId }, user: { id: userId } },
    });

    if (reviewEntity) {
      return;
    }

    await this.reviewRepository.save({
      booking: { id: bookingId },
      user: { id: userId },
      barber: { id: barberId },
      branch: { id: branchId },
      status: ReviewStatusEnum.Pending,
      barber_comment: 'Default comment for barber',
      branch_comment: 'Default comment for branch',
      barber_rating: 0,
      branch_rating: 0,
    });
  }
}
