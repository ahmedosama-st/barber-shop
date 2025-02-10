import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueConstraintsToBookingAndTimeslots1739226126955
  implements MigrationInterface
{
  name = 'AddUniqueConstraintsToBookingAndTimeslots1739226126955';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "time_slots" ADD CONSTRAINT "UQ_351fd9b646b7b51b6ab9170911f" UNIQUE ("date", "start_time", "end_time", "barber_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "UQ_a2ff10c727e8adc4ce8fb70eb65" UNIQUE ("booking_date", "barber_id", "branch_id", "user_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP CONSTRAINT "UQ_a2ff10c727e8adc4ce8fb70eb65"`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" DROP CONSTRAINT "UQ_351fd9b646b7b51b6ab9170911f"`,
    );
  }
}
