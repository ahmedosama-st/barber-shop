import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPendingAndOnholdEnumValuesToBookingAndSlotAvailabilityEnums1751792184681
  implements MigrationInterface
{
  name =
    'AddPendingAndOnholdEnumValuesToBookingAndSlotAvailabilityEnums1751792184681';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."idx_unique_active_booking"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."time_slots_status_enum" RENAME TO "time_slots_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."time_slots_status_enum" AS ENUM('Available', 'Booked', 'Closed', 'OnHold')`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" TYPE "public"."time_slots_status_enum" USING "status"::"text"::"public"."time_slots_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" SET DEFAULT 'Available'`,
    );
    await queryRunner.query(`DROP TYPE "public"."time_slots_status_enum_old"`);
    await queryRunner.query(
      `ALTER TYPE "public"."bookings_status_enum" RENAME TO "bookings_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."bookings_status_enum" AS ENUM('Confirmed', 'Cancelled', 'Completed', 'Pending')`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" TYPE "public"."bookings_status_enum" USING "status"::"text"::"public"."bookings_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Confirmed'`,
    );
    await queryRunner.query(`DROP TYPE "public"."bookings_status_enum_old"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_unique_active_booking" ON "bookings" ("user_id", "barber_id", "branch_id", "booking_date") WHERE (status = 'Confirmed'::bookings_status_enum)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."idx_unique_active_booking"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."bookings_status_enum_old" AS ENUM('Confirmed', 'Cancelled', 'Completed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" TYPE "public"."bookings_status_enum_old" USING "status"::"text"::"public"."bookings_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Confirmed'`,
    );
    await queryRunner.query(`DROP TYPE "public"."bookings_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."bookings_status_enum_old" RENAME TO "bookings_status_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."time_slots_status_enum_old" AS ENUM('Available', 'Booked', 'Closed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" TYPE "public"."time_slots_status_enum_old" USING "status"::"text"::"public"."time_slots_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "status" SET DEFAULT 'Available'`,
    );
    await queryRunner.query(`DROP TYPE "public"."time_slots_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."time_slots_status_enum_old" RENAME TO "time_slots_status_enum"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_unique_active_booking" ON "bookings" ("user_id", "barber_id", "branch_id", "booking_date") WHERE (status = 'Confirmed'::bookings_status_enum)`,
    );
  }
}
