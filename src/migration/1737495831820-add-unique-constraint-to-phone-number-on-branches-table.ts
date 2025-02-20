import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueConstraintToPhoneNumberOnBranchesTable1737495831820
  implements MigrationInterface
{
  name = 'AddUniqueConstraintToPhoneNumberOnBranchesTable1737495831820';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "UQ_ef6282c74e0bbad5856cb073327" UNIQUE ("phone_number")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "UQ_ef6282c74e0bbad5856cb073327"`,
    );
  }
}
