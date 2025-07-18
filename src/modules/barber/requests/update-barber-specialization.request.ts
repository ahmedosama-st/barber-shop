import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, ValidateNested } from 'class-validator';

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
    description: 'Service details for the specialization',
    type: ServiceDto,
  })
  @ValidateNested()
  @Type(() => ServiceDto)
  @IsNotEmpty()
  service: ServiceDto;
}