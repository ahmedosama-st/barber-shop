import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDescriptionColumnToServicesTable1741303218347
  implements MigrationInterface
{
  name = 'AddDescriptionColumnToServicesTable1741303218347';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "services" ADD "description" text`);
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-06T23:20:19.534Z"'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-04'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(`ALTER TABLE "services" DROP COLUMN "description"`);
  }
}
