import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddClaimsTable1744039559227 implements MigrationInterface {
  name = 'AddClaimsTable1744039559227';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."claims_status_enum" AS ENUM('Pending', 'Approved', 'Rejected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "claims" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "requested_on" TIMESTAMP NOT NULL, "approved_on" TIMESTAMP, "rejected_on" TIMESTAMP, "rejection_reason" character varying, "status" "public"."claims_status_enum" NOT NULL DEFAULT 'Pending', "amount" integer NOT NULL, "user_id" uuid, CONSTRAINT "PK_96c91970c0dcb2f69fdccd0a698" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "points" DROP COLUMN "total_earned"`);
    await queryRunner.query(
      `ALTER TABLE "points" DROP COLUMN "total_redeemed"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" DROP COLUMN "total_withdrawn"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-04-07T15:26:00.403Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" DROP CONSTRAINT "UQ_5dd29714d768701c6b338e52ecc"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."points_settings_type_enum" RENAME TO "points_settings_type_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_settings_type_enum" AS ENUM('Conversion', 'Earning', 'Deduction')`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ALTER COLUMN "type" TYPE "public"."points_settings_type_enum" USING "type"::"text"::"public"."points_settings_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."points_settings_type_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ADD CONSTRAINT "UQ_5dd29714d768701c6b338e52ecc" UNIQUE ("type", "reference_value")`,
    );
    await queryRunner.query(
      `ALTER TABLE "claims" ADD CONSTRAINT "FK_6b6d7ad7d8c3982b44194fd542c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "claims" DROP CONSTRAINT "FK_6b6d7ad7d8c3982b44194fd542c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" DROP CONSTRAINT "UQ_5dd29714d768701c6b338e52ecc"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_settings_type_enum_old" AS ENUM('Conversion', 'Earning')`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ALTER COLUMN "type" TYPE "public"."points_settings_type_enum_old" USING "type"::"text"::"public"."points_settings_type_enum_old"`,
    );
    await queryRunner.query(`DROP TYPE "public"."points_settings_type_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."points_settings_type_enum_old" RENAME TO "points_settings_type_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ADD CONSTRAINT "UQ_5dd29714d768701c6b338e52ecc" UNIQUE ("type", "reference_value")`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-04-07'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD "total_withdrawn" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD "total_redeemed" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD "total_earned" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(`DROP TABLE "claims"`);
    await queryRunner.query(`DROP TYPE "public"."claims_status_enum"`);
  }
}
