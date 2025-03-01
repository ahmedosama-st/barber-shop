import { UUID } from '@common/types/uuid.type';
import { ReviewDto } from '@modules/review/dtos/review.dto';

export class ReviewCreatedEvent {
  constructor(
    public readonly barberId: UUID,
    public readonly branchId: UUID,
    public readonly review: ReviewDto,
  ) {}
}
