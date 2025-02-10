import { Mapper } from '@common/database/contracts/mapper';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';

export class BarberMapper extends Mapper<BarberEntity, BarberDto> {
  entityToDto(entity: BarberEntity): BarberDto {
    throw new Error('Method not implemented.');
  }

  dtoToEntity(dto: BarberDto): Partial<BarberEntity> {
    throw new Error('Method not implemented.');
  }
}
