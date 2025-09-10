import { UUID } from '@common/types/uuid.type';
import {
  IsDecimal,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewRequest {
  @ApiProperty({
    description: 'ID of the booking being reviewed',
    format: 'uuid',
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
  })
  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  bookingId: UUID;

  @ApiProperty({
    description: 'ID of the barber being reviewed',
    format: 'uuid',
    example: 'b2c3d4e5-f6g7-8h9i-j0k1-l2m3n4o5p6q7',
  })
  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  barberId: UUID;

  @ApiProperty({
    description: 'ID of the branch being reviewed',
    format: 'uuid',
    example: 'c3d4e5f6-g7h8-9i0j-k1l2-m3n4o5p6q7r8',
  })
  @IsUUID(4)
  @IsNotEmpty()
  @Expose()
  branchId: UUID;

  @ApiProperty({
    description: 'Rating for the barber (1-5 scale)',
    type: 'number',
    example: 4.5,
  })
  @IsDecimal()
  @IsNotEmpty()
  @Expose()
  barber_rating: number;

  @ApiProperty({
    description: 'Comment about the barber service',
    maxLength: 500,
    example: 'Great haircut, very professional and friendly service!',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Expose()
  barber_comment: string;

  @ApiProperty({
    description: 'Rating for the branch (1-5 scale)',
    type: 'number',
    example: 4.0,
  })
  @IsDecimal()
  @IsNotEmpty()
  @Expose()
  branch_rating: number;

  @ApiProperty({
    description: 'Comment about the branch experience',
    maxLength: 500,
    example: 'Clean and well-organized salon with good atmosphere.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  @Expose()
  branch_comment: string;
}
