import { UserDto } from '@modules/user/dto/user.dto';
import { VoucherStatusEnum } from '@modules/voucher/enums/voucher-status.enum';
import { Expose, Type } from 'class-transformer';

export class VoucherDto {
  @Expose()
  code: string;
  @Expose()
  @Type(() => UserDto)
  user: UserDto;
  @Expose()
  amount: number;
  @Expose()
  expiryDate: Date;
  @Expose()
  status: VoucherStatusEnum;
}
