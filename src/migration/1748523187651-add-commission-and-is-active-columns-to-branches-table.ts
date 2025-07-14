import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCommissionAndIsActiveColumnsToBranchesTable1748523187651
  implements MigrationInterface
{
  name = 'AddCommissionAndIsActiveColumnsToBranchesTable1748523187651';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "is_active" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "commission" numeric DEFAULT 0 NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "commission"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "is_active"`);
  }
}
