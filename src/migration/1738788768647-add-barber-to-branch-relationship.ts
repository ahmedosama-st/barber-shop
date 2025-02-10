import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBarberToBranchRelationship1738788768647
  implements MigrationInterface
{
  name = 'AddBarberToBranchRelationship1738788768647';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "barbers" ADD "branch_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_14f76b99631256286e03be1f82d" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_14f76b99631256286e03be1f82d"`,
    );
    await queryRunner.query(`ALTER TABLE "barbers" DROP COLUMN "branch_id"`);
  }
}
