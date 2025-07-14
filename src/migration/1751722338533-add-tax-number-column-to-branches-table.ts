import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTaxNumberColumnToBranchesTable1751722338533
  implements MigrationInterface
{
  name = 'AddTaxNumberColumnToBranchesTable1751722338533';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "tax_number" character varying DEFAULT '' NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "tax_number"`);
  }
}
