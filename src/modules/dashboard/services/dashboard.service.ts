import { Injectable } from '@nestjs/common';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';
import { Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { plainToInstance } from 'class-transformer';
import { InjectRepository } from '@nestjs/typeorm';
import { getComparisonOperatorValue } from '@common/enums/comparison-operator.enum';
import { GetBarbersResponse } from '@modules/dashboard/responses/get-barbers.response';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
  ) {}
  async getBarbers(query: FilterBarbersRequest): Promise<GetBarbersResponse[]> {
    const queryBuilder = this.barberRepository
      .createQueryBuilder('barber')
      .leftJoinAndSelect('barber.branch', 'branch')
      .leftJoinAndSelect('barber.user', 'user')
      .leftJoinAndSelect('barber.workingHours', 'workingHours')
      .leftJoinAndSelect('barber.specializations', 'specializations')
      .leftJoinAndSelect('specializations.service', 'service')
      .where('barber.available = :isAvailable', {
        isAvailable: query.isAvailable ?? true,
      })
      .andWhere('barber.deletedAt IS NULL')
      .orderBy('barber.createdAt', 'DESC');

    if (query.name) {
      queryBuilder.andWhere('user.username ILIKE :name', {
        name: `%${query.name}%`,
      });
    }

    if (query.rating) {
      queryBuilder.andWhere(
        `barber.rating ${getComparisonOperatorValue(query.rating.operator)} :rating`,
        {
          rating: query.rating.value,
        },
      );
    }

    if (query.branchIds) {
      queryBuilder.andWhere('branch.id IN (:...branchIds)', {
        branchIds: query.branchIds,
      });
    }

    const entities = await queryBuilder.getMany();

    return plainToInstance(GetBarbersResponse, entities, {
      excludeExtraneousValues: true,
    });
  }
}
