import { UUID } from '@common/types/uuid.type';
import {
  IsDecimal,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Expose } from 'class-transformer';

export class CreateReviewRequest {
  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  bookingId: UUID;

  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  barberId: UUID;

  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  branchId: UUID;

  @IsDecimal()
  @IsNotEmpty()
  @Expose()
  barber_rating: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Expose()
  barber_comment: string;

  @IsDecimal()
  @IsNotEmpty()
  @Expose()
  branch_rating: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Expose()
  branch_comment: string;
}
