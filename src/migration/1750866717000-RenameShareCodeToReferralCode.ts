import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameShareCodeToReferralCode1750866717000
  implements MigrationInterface
{
  name = 'RenameShareCodeToReferralCode1750866717000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "shareCode" TO "referralCode"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "referralCode" TO "shareCode"`,
    );
  }
}
