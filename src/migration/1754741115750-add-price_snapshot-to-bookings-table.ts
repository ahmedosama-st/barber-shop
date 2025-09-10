import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPriceSnapshotToBookingsTable1754741115750
  implements MigrationInterface
{
  name = 'AddPriceSnapshotToBookingsTable1754741115750';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "time_slots" DROP CONSTRAINT "FK_768b800c48d196a50df91e86e0d"`,
    );
    // Check if constraint exists before dropping
    const shopConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_users_shop_id' AND table_name = 'users'
        `);
    if (shopConstraintExists.length > 0) {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT "FK_users_shop_id"`,
      );
    }

    const referralConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_users_referred_by_id' AND table_name = 'users'
        `);
    if (referralConstraintExists.length > 0) {
      await queryRunner.query(
        `ALTER TABLE "users" DROP CONSTRAINT "FK_users_referred_by_id"`,
      );
    }

    const bookingConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'UQ_a2ff10c727e8adc4ce8fb70eb65' AND table_name = 'bookings'
        `);
    if (bookingConstraintExists.length > 0) {
      await queryRunner.query(
        `ALTER TABLE "bookings" DROP CONSTRAINT "UQ_a2ff10c727e8adc4ce8fb70eb65"`,
      );
    }

    const nameColumnExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'barbers' AND column_name = 'name'
        `);
    if (nameColumnExists.length > 0) {
      await queryRunner.query(`ALTER TABLE "barbers" DROP COLUMN "name"`);
    }
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD "price_snapshot" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-08-09T12:05:17.502Z"'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."points_transactions_type_enum" RENAME TO "points_transactions_type_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_transactions_type_enum" AS ENUM('Earned', 'Redeemed', 'Withdrawn', 'Deducted', 'ReferralBonus')`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "type" TYPE "public"."points_transactions_type_enum" USING "type"::"text"::"public"."points_transactions_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."points_transactions_type_enum_old"`,
    );
    // Check if constraints exist before adding them
    const timeSlotsConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_768b800c48d196a50df91e86e0d' AND table_name = 'time_slots'
        `);
    if (timeSlotsConstraintExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "time_slots" ADD CONSTRAINT "FK_768b800c48d196a50df91e86e0d" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
      );
    }

    const usersReferralConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_a78a00605c95ca6737389f6360b' AND table_name = 'users'
        `);
    if (usersReferralConstraintExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "users" ADD CONSTRAINT "FK_a78a00605c95ca6737389f6360b" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
      );
    }

    const usersShopConstraintExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_39e0ab619d2865a101db749751a' AND table_name = 'users'
        `);
    if (usersShopConstraintExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "users" ADD CONSTRAINT "FK_39e0ab619d2865a101db749751a" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_39e0ab619d2865a101db749751a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_a78a00605c95ca6737389f6360b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" DROP CONSTRAINT "FK_768b800c48d196a50df91e86e0d"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_transactions_type_enum_old" AS ENUM('Earned', 'Redeemed', 'Withdrawn', 'Deducted')`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "type" TYPE "public"."points_transactions_type_enum_old" USING "type"::"text"::"public"."points_transactions_type_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."points_transactions_type_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."points_transactions_type_enum_old" RENAME TO "points_transactions_type_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-08-04'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP COLUMN "price_snapshot"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD "name" character varying NOT NULL DEFAULT 'John doe'`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "UQ_a2ff10c727e8adc4ce8fb70eb65" UNIQUE ("user_id", "barber_id", "branch_id", "booking_date")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_shop_id" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ADD CONSTRAINT "FK_768b800c48d196a50df91e86e0d" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
