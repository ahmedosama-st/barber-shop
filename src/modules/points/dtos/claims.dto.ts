import { UUID } from '@common/types/uuid.type';
import { ClaimStatusEnum } from '@modules/points/enums/claim-status.enum';
import { Expose, Type } from 'class-transformer';
import { UserDto } from '@modules/user/dto/user.dto';

export class ClaimsDto {
  @Expose()
  id: UUID;
  @Expose()
  userId: UUID;
  @Expose()
  amount: number;
  @Expose()
  requestedOn: Date;
  @Expose()
  approvedOn: Date;
  @Expose()
  rejectedOn: Date;
  @Expose()
  rejectionReason: string;
  @Expose()
  status: ClaimStatusEnum;
  @Type(() => UserDto)
  @Expose()
  user: UserDto;
}
