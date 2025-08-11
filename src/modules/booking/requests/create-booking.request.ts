import { UUID } from '@common/types/uuid.type';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Exclude, Type } from 'class-transformer';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
import { IsValidTimeRange } from '@common/validators/is-valid-time-range.validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerifiedDiscountsDto } from '@modules/booking/dtos/verified-discounts.dto';

export class CreateBookingRequest {
  @Exclude()
  userId: UUID;

  @ApiProperty({
    description: 'ID of the barber',
    type: 'string',
    format: 'uuid',
  })
  @IsNotEmpty()
  @IsUUID()
  barberId: UUID;

  @ApiProperty({
    description: 'ID of the branch',
    type: 'string',
    format: 'uuid',
  })
  @IsNotEmpty()
  @IsUUID()
  branchId: UUID;

  @ApiProperty({
    description: 'ID of the shop',
    type: 'string',
    format: 'uuid',
  })
  @IsNotEmpty()
  @IsUUID()
  shopId: UUID;

  @ApiProperty({
    description: 'Time slot details',
    type: AttachTimeSlotRequest, // Swagger will use the metadata from AttachTimeSlotRequest to document this field.
  })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => AttachTimeSlotRequest)
  @IsValidTimeRange()
  timeslot: AttachTimeSlotRequest;

  @ApiProperty({
    description: 'List of service IDs',
    type: [String],
    format: 'uuid',
    isArray: true,
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '123e4567-e89b-12d3-a456-426614174001',
    ],
  })
  @IsArray()
  @IsNotEmpty()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  serviceIds: UUID[];

  @ApiProperty({
    description: 'Total amount for the booking',
    type: 'number',
    example: 100,
  })
  @IsNotEmpty()
  @IsNumber()
  totalAmount: number;

  @IsBoolean()
  @IsOptional()
  usePoints?: boolean;

  @ApiProperty({
    description: 'Optional promo code',
    type: 'string',
    required: false,
    example: 'SUMMER10',
  })
  @IsString()
  @IsOptional()
  promoCode?: string;

  @ApiProperty({
    description: 'Verified discounts from price calculation',
    type: VerifiedDiscountsDto,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => VerifiedDiscountsDto)
  verifiedDiscounts?: VerifiedDiscountsDto;
}
