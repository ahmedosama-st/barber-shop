import { IsArray, IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';

export enum ServiceOperationEnum {
  Attach = 'attach',
  Detach = 'detach',
}

export class UpdateBarberServicesRequest {
  @ApiProperty({
    description: 'Operation to perform on services',
    enum: ServiceOperationEnum,
    example: ServiceOperationEnum.Attach,
  })
  @IsNotEmpty()
  @IsEnum(ServiceOperationEnum)
  operation: ServiceOperationEnum;

  @ApiProperty({
    description: 'Array of service IDs to attach or detach',
    type: [String],
    example: ['5a047dc9-5bd4-485f-a5a0-89b337b7ff11'],
  })
  @IsArray()
  @IsUUID(4, { each: true })
  @IsNotEmpty({ each: true })
  serviceIds: UUID[];
}