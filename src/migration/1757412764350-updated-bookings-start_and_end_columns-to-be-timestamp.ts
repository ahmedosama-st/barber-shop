import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatedBookingsStartAndEndColumnsToBeTimestamp1757412764350
  implements MigrationInterface
{
  name = 'UpdatedBookingsStartAndEndColumnsToBeTimestamp1757412764350';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "end_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "booking_date"`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "start_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "starts_at" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "ends_at" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-09-09T10:12:46.269Z"'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-08-09'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "ends_at"`);
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "starts_at"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "start_time" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "booking_date" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "end_time" character varying NOT NULL`,
    );
  }
}
