import { Injectable } from '@nestjs/common';
import { RolesEnum } from '@common/enums/roles.enum';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async getCounts(from: string, to: string) {
    const results = await this.entityManager.query(
      `
      SELECT 
        (SELECT COUNT("id") FROM barbers) as "barberCount",
        (SELECT COUNT("id") FROM branches) as "branchCount",
        (SELECT COUNT("id") FROM bookings) as "bookingCount",
        (SELECT COUNT("id") FROM "users" WHERE role = $1) as "userCount",
        (SELECT COUNT("id") FROM shops) as "shopCount",
        (SELECT COUNT("id") FROM "users" WHERE role = $2) as "managerCount",
        (SELECT COUNT("id") FROM "users" WHERE role = $3) as "ownerCount",
        (SELECT SUM("amount") FROM "audits" WHERE "created_at" BETWEEN $4 AND $5)
    `,
      [RolesEnum.Customer, RolesEnum.Manager, RolesEnum.Owner, from, to],
    );

    const counts = results[0];

    return {
      barberCount: Number(counts.barberCount),
      branchCount: Number(counts.branchCount),
      bookingCount: Number(counts.bookingCount),
      userCount: Number(counts.userCount),
      shopCount: Number(counts.shopCount),
      managerCount: Number(counts.managerCount),
      ownerCount: Number(counts.ownerCount),
      totalMoney: Number(counts.sum),
    };
  }
}
