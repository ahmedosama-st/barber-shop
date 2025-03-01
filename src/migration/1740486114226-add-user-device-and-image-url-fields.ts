import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserDeviceAndImageUrlFields1740486114226
  implements MigrationInterface
{
  name = 'AddUserDeviceAndImageUrlFields1740486114226';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "device_token" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "picture_url" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "picture_url"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "device_token"`);
  }
}
