import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStartTimeAndEndTimeColumnsToBookingsTable1757152823340
  implements MigrationInterface
{
  name = 'AddStartTimeAndEndTimeColumnsToBookingsTable1757152823340';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "is_confirmed"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "start_time" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "end_time" TIMESTAMP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "end_time"`);
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "start_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "is_confirmed" boolean NOT NULL DEFAULT false`,
    );
  }
}
