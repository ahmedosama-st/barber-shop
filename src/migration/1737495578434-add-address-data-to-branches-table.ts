import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAddressDataToBranchesTable1737495578434
  implements MigrationInterface
{
  name = 'AddAddressDataToBranchesTable1737495578434';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "street" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "city" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "building_number" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "postal_code" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "postal_code"`);
    await queryRunner.query(
      `ALTER TABLE "branches" DROP COLUMN "building_number"`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "city"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "street"`);
  }
}
