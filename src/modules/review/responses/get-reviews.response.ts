import { UUID } from '@common/types/uuid.type';
import { ReviewStatusEnum } from '@modules/review/enums/review-status.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

type ReviewResponse = {
  id: UUID;
  branch_rating: number;
  branch_comment: string;
  barber_rating: number;
  barber_comment: string;
  user?: Partial<UserDto>;
  barber?: Partial<BarberDto>;
  branch?: Partial<BranchDto>;
  booking?: Partial<BookingDto>;
};

export type GetUserPendingReviewsResponse = Record<
  ReviewStatusEnum.Pending,
  ReviewResponse[]
>;
