import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsString,
  IsUUID,
} from 'class-validator';

export class UpdateBranchWorkingHoursRequest {
  @ApiProperty({
    description: 'Operation to perform on working hours',
    enum: ['attach', 'detach'],
    example: 'attach',
  })
  @IsIn(['attach', 'detach'])
  @IsString()
  @IsNotEmpty()
  operation: 'attach' | 'detach';

  @ApiProperty({
    description: 'List of working-hours IDs to attach to the branch',
    type: [String],
    format: 'uuid',
    example: [
      '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
      'b2c3d4e5-f6g7-8h9i-j0k1-l2m3n4o5p6q7',
    ],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @ArrayUnique()
  @ArrayMinSize(1)
  workingHourIds: UUID[];
}
