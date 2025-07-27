import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDeductedTypeToPointsTransactionsTable1742710034447
  implements MigrationInterface
{
  name = 'AddDeductedTypeToPointsTransactionsTable1742710034447';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-23T06:07:15.568Z"'`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."points_transactions_type_enum" RENAME TO "points_transactions_type_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."points_transactions_type_enum" AS ENUM('Earned', 'Redeemed', 'Withdrawn', 'Deducted')`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "type" TYPE "public"."points_transactions_type_enum" USING "type"::"text"::"public"."points_transactions_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."points_transactions_type_enum_old"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."points_transactions_type_enum_old" AS ENUM('Earned', 'Redeemed', 'Withdrawn')`,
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
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-18'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
  }
}
