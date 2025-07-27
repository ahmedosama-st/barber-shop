import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueIndexToUserTokensTable1741522151425
  implements MigrationInterface
{
  name = 'AddUniqueIndexToUserTokensTable1741522151425';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-09T12:09:12.664Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" ADD CONSTRAINT "UQ_363e522186dfb246bb00813f0f2" UNIQUE ("token", "guest_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" ADD CONSTRAINT "UQ_878b04ab5fa3c2c97862d3bc529" UNIQUE ("token", "user_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" DROP CONSTRAINT "UQ_878b04ab5fa3c2c97862d3bc529"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" DROP CONSTRAINT "UQ_363e522186dfb246bb00813f0f2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-08'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
  }
}
