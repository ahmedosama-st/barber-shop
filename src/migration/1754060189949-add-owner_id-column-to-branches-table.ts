import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOwnerIdColumnToBranchesTable1754060189949
  implements MigrationInterface
{
  name = 'AddOwnerIdColumnToBranchesTable1754060189949';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "owner_id" uuid DEFAULT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_f9bc6014ebb3ccd5bcaf85d218e" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_f9bc6014ebb3ccd5bcaf85d218e"`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "owner_id"`);
  }
}
