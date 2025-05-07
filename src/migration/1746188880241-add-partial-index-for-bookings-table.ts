import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPartialIndexForBookingsTable1746188880241
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_booking ON bookings (user_id, barber_id, branch_id, booking_date) WHERE status = 'Confirmed';`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_unique_active_booking`);
  }
}
