import { Mapper } from '@common/database/contracts/mapper';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';
import { Injectable } from '@nestjs/common';

@Injectable()
export class TimeslotMapper extends Mapper<TimeSlotEntity, TimeSlotDto> {
  entityToDto(entity: TimeSlotEntity): TimeSlotDto {
    return {
      barberId: entity.barber.id,
      date: entity.date,
      startTime: entity.startTime,
      endTime: entity.endTime,
      status: entity.status,
    };
  }
  dtoToEntity(dto: TimeSlotDto): Partial<TimeSlotEntity> {
    const entity = new TimeSlotEntity();

    entity.barber.id = dto.barberId;
    entity.date = dto.date;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;
    entity.status = dto.status ?? SlotAvailabilityEnum.Available;

    return entity;
  }
}
