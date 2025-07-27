import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPointsTable1740835793023 implements MigrationInterface {
  name = 'AddPointsTable1740835793023';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "points" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "points" integer NOT NULL DEFAULT '0', "total_earned" integer NOT NULL DEFAULT '0', "total_redeemed" integer NOT NULL DEFAULT '0', "total_withdrawn" integer NOT NULL DEFAULT '0', "user_id" uuid, CONSTRAINT "PK_57a558e5e1e17668324b165dadf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_transactions_type_enum" AS ENUM('Earned', 'Redeemed', 'Withdrawn')`,
    );
    await queryRunner.query(
      `CREATE TABLE "points_transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "points_change" integer NOT NULL DEFAULT '0', "type" "public"."points_transactions_type_enum" NOT NULL, "description" text, "user_id" uuid, "booking_id" uuid, CONSTRAINT "PK_b368729603fe6bc50fdb6750b33" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-01T13:29:54.315Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD CONSTRAINT "FK_33bfb626d2281b6380a70e0d308" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_c727fda76a7af7e135d74721a76" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_c727fda76a7af7e135d74721a76"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" DROP CONSTRAINT "FK_33bfb626d2281b6380a70e0d308"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-02-18'`,
    );
    await queryRunner.query(`DROP TABLE "points_transactions"`);
    await queryRunner.query(
      `DROP TYPE "public"."points_transactions_type_enum"`,
    );
    await queryRunner.query(`DROP TABLE "points"`);
  }
}
