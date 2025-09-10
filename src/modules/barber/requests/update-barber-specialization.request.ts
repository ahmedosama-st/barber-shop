import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
} from 'class-validator';

export enum SpecializationOperation {
  ADD = 'add',
  DELETE = 'delete',
}

export class UpdateBarberSpecializationRequest {
  @ApiProperty({
    description: 'Operation to perform on specialization',
    enum: SpecializationOperation,
    example: SpecializationOperation.ADD,
  })
  @IsEnum(SpecializationOperation)
  @IsNotEmpty()
  operation: SpecializationOperation;

  @ApiProperty({
    description: 'Years of experience for the specialization',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  yearsOfExperience: number;

  @ApiProperty({
    description: 'Price override for the specialization (optional)',
    example: null,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  priceOverride?: number | null;

  @ApiProperty({
    description: 'Service ID for the specialization',
    format: 'uuid',
    example: 'feadab48-0157-4228-917b-e65c2c455ba0',
  })
  @IsUUID()
  @IsNotEmpty()
  serviceId: UUID;
}
