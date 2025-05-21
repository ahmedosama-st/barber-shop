import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQrcodeColumnToBranchesTable1747743545509
  implements MigrationInterface
{
  name = 'AddQrcodeColumnToBranchesTable1747743545509';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "branches" ADD "qrcode" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "qrcode"`);
  }
}
