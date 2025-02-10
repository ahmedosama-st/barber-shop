import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBookingDateToBookingsTable1739186627963
  implements MigrationInterface
{
  name = 'AddBookingDateToBookingsTable1739186627963';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "booking_date" TIMESTAMP`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "booking_date"`,
    );
  }
}
