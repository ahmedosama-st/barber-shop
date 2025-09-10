import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateStartTimeAndEndTimeColumnsToString1757405704285
  implements MigrationInterface
{
  name = 'UpdateStartTimeAndEndTimeColumnsToString1757405704285';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "start_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "start_time" character varying NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "end_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "end_time" character varying NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "end_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "end_time" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "start_time"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "start_time" TIMESTAMP NOT NULL`,
    );
  }
}
