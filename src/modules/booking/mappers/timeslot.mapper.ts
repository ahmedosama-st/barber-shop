import { Mapper } from '@common/database/contracts/mapper';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';
import { Injectable } from '@nestjs/common';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

@Injectable()
export class TimeslotMapper extends Mapper<TimeSlotEntity, TimeSlotDto> {
  entityToDto(entity: TimeSlotEntity): TimeSlotDto {
    return {
      id: entity.id,
      barberId: entity.barber.id,
      date: entity.date,
      startTime: entity.startTime,
      endTime: entity.endTime,
      status: entity.status,
    };
  }
  dtoToEntity(dto: TimeSlotDto): Partial<TimeSlotEntity> {
    const entity = new TimeSlotEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.barber = { id: dto.barberId } as BarberEntity;
    entity.date = dto.date;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;
    entity.status = dto.status ?? SlotAvailabilityEnum.Available;

    return entity;
  }
}
