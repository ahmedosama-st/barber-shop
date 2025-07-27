import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPointsSettingsTable1740841474772 implements MigrationInterface {
  name = 'AddPointsSettingsTable1740841474772';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."points_settings_type_enum" AS ENUM('Conversion', 'Earning')`,
    );
    await queryRunner.query(
      `CREATE TABLE "points_settings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "type" "public"."points_settings_type_enum" NOT NULL, "reference_value" numeric(2,1) NOT NULL, "points_per_currency" integer NOT NULL, "points_earned" integer NOT NULL, CONSTRAINT "UQ_5dd29714d768701c6b338e52ecc" UNIQUE ("type", "reference_value"), CONSTRAINT "PK_5a6f590e91992eb01cc9b3541a0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-01T15:04:35.980Z"'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-01'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(`DROP TABLE "points_settings"`);
    await queryRunner.query(`DROP TYPE "public"."points_settings_type_enum"`);
  }
}
