import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateBookingTable1746191183124 implements MigrationInterface {
  name = 'UpdateBookingTable1746191183124';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "cancelled_at" TIMESTAMP`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" ADD "cancelled_by" uuid`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "completed_at" TIMESTAMP`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "completed_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "cancelled_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "cancelled_at"`,
    );
  }
}
