import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatePostalCodeToInteger1754325301979
  implements MigrationInterface
{
  name = 'UpdatePostalCodeToInteger1754325301979';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop existing constraints if they exist
    try {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_shop_id"`,
      );
    } catch (error) {
      console.log(
        'Constraint FK_users_shop_id does not exist or already dropped',
      );
    }

    try {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_referred_by_id"`,
      );
    } catch (error) {
      console.log(
        'Constraint FK_users_referred_by_id does not exist or already dropped',
      );
    }

    // Remove the line that tries to drop the non-existent constraint FK_a78a00605c95ca6737389f6360b

    try {
      await queryRunner.query(
        `DROP INDEX IF EXISTS "public"."idx_unique_active_booking"`,
      );
    } catch (error) {
      console.log(
        'Index idx_unique_active_booking does not exist or already dropped',
      );
    }

    try {
      await queryRunner.query(
        `ALTER TABLE "barber_specializations" DROP CONSTRAINT IF EXISTS "UQ_barber_service_specialization"`,
      );
    } catch (error) {
      console.log(
        'Constraint UQ_barber_service_specialization does not exist or already dropped',
      );
    }

    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Pending'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-08-04T16:35:03.006Z"'`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "postal_code"`);
    await queryRunner.query(`ALTER TABLE "branches" ADD "postal_code" integer`);
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "commission" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "tax_number" DROP NOT NULL`,
    );
    // Handle duplicate empty tax_number values by setting them to NULL
    await queryRunner.query(
      `UPDATE "branches" SET "tax_number" = NULL WHERE "tax_number" = ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "UQ_dbf4c0d6d7faae82ff671216c00" UNIQUE ("tax_number")`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "tax_number" DROP DEFAULT`,
    );
    await queryRunner.query(`ALTER TABLE "users"
            ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    await queryRunner.query(`ALTER TABLE "users"
            ADD CONSTRAINT "FK_users_shop_id" FOREIGN KEY ("shop_id") REFERENCES "shops" ("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop constraints with proper error handling
    try {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_shop_id"`,
      );
    } catch (error) {
      console.log(
        'Constraint FK_users_shop_id does not exist or already dropped',
      );
    }

    try {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_referred_by_id"`,
      );
    } catch (error) {
      console.log(
        'Constraint FK_users_referred_by_id does not exist or already dropped',
      );
    }

    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "tax_number" SET DEFAULT ''`,
    );

    try {
      await queryRunner.query(
        `ALTER TABLE "branches" DROP CONSTRAINT IF EXISTS "UQ_dbf4c0d6d7faae82ff671216c00"`,
      );
    } catch (error) {
      console.log(
        'Constraint UQ_dbf4c0d6d7faae82ff671216c00 does not exist or already dropped',
      );
    }

    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "tax_number" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "commission" SET DEFAULT '0'`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "postal_code"`);
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "postal_code" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-06-25'`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Confirmed'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );

    try {
      await queryRunner.query(`ALTER TABLE "barber_specializations"
                ADD CONSTRAINT "UQ_barber_service_specialization" UNIQUE ("barber_id", "service_id")`);
    } catch (error) {
      console.log(
        'Constraint UQ_barber_service_specialization already exists or cannot be added',
      );
    }

    try {
      await queryRunner.query(
        `CREATE UNIQUE INDEX IF NOT EXISTS "idx_unique_active_booking" ON "bookings" ("barber_id", "booking_date", "branch_id", "user_id") WHERE (status = 'Confirmed'::bookings_status_enum)`,
      );
    } catch (error) {
      console.log(
        'Index idx_unique_active_booking already exists or cannot be created',
      );
    }

    // Add back the original constraints with their correct names
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_shop_id" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }
}
