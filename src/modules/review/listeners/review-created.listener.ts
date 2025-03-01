import { Injectable } from '@nestjs/common';
import { ReviewService } from '@modules/review/service/review.service';
import { BarberService } from '@modules/barber/services/barber.service';
import { BranchService } from '@modules/branch/services/branch.service';
import { OnEvent } from '@nestjs/event-emitter';
import { ReviewCreatedEvent } from '@modules/review/events/review-created.event';
import { ShopService } from '@modules/shop/services/shop.service';
import { PointsService } from '@modules/points/services/points.service';

@Injectable()
export class ReviewCreatedListener {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly barberService: BarberService,
    private readonly branchService: BranchService,
    private readonly shopService: ShopService,
    private readonly pointsService: PointsService,
  ) {}

  @OnEvent('review.created')
  async handle(event: ReviewCreatedEvent) {
    const avgBarberRating =
      await this.reviewService.calculateAvgRatingForBarber(event.barberId);
    const avgBranchRating =
      await this.reviewService.calculateAvgRatingForBranch(event.branchId);

    await this.barberService.updateRating(event.barberId, avgBarberRating);
    const branch = await this.branchService.updateRating(
      event.branchId,
      avgBranchRating,
    );
    await this.shopService.updateRating(branch.shop.id);

    await this.pointsService.updatePointsAfterReview(event.review);
  }
}
