import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdatePostalCodeToInteger1754325301979 implements MigrationInterface {
    name = 'UpdatePostalCodeToInteger1754325301979'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_users_shop_id"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_users_referred_by_id"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a78a00605c95ca6737389f6360b"`);
        await queryRunner.query(`DROP INDEX "public"."idx_unique_active_booking"`);
        await queryRunner.query(`ALTER TABLE "barber_specializations" DROP CONSTRAINT "UQ_barber_service_specialization"`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Pending'`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-08-04T16:35:03.006Z"'`);
        await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "postal_code"`);
        await queryRunner.query(`ALTER TABLE "branches" ADD "postal_code" integer`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "commission" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "tax_number" DROP NOT NULL`);
        // Handle duplicate empty tax_number values by setting them to NULL
        await queryRunner.query(`UPDATE "branches" SET "tax_number" = NULL WHERE "tax_number" = ''`);
        await queryRunner.query(`ALTER TABLE "branches" ADD CONSTRAINT "UQ_dbf4c0d6d7faae82ff671216c00" UNIQUE ("tax_number")`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "tax_number" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a78a00605c95ca6737389f6360b" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_39e0ab619d2865a101db749751a" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_39e0ab619d2865a101db749751a"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a78a00605c95ca6737389f6360b"`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "tax_number" SET DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "branches" DROP CONSTRAINT "UQ_dbf4c0d6d7faae82ff671216c00"`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "tax_number" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "branches" ALTER COLUMN "commission" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "postal_code"`);
        await queryRunner.query(`ALTER TABLE "branches" ADD "postal_code" character varying`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-06-25'`);
        await queryRunner.query(`ALTER TABLE "bookings" ALTER COLUMN "status" SET DEFAULT 'Confirmed'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`ALTER TABLE "barber_specializations" ADD CONSTRAINT "UQ_barber_service_specialization" UNIQUE ("barber_id", "service_id")`);
        await queryRunner.query(`CREATE UNIQUE INDEX "idx_unique_active_booking" ON "bookings" ("barber_id", "booking_date", "branch_id", "user_id") WHERE (status = 'Confirmed'::bookings_status_enum)`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a78a00605c95ca6737389f6360b" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_users_shop_id" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

}
