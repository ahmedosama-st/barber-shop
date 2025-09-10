import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateBookingDateToBeString1757411180928
  implements MigrationInterface
{
  name = 'UpdateBookingDateToBeString1757411180928';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "booking_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "booking_date" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "booking_date"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "booking_date" TIMESTAMP`,
    );
  }
}
