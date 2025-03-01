import { UserDto } from '@modules/user/dto/user.dto';

export class PointsDto {
  user: UserDto;

  points: number;

  totalEarned: number;

  totalRedeemed: number;

  totalWithdrawn: number;
}
