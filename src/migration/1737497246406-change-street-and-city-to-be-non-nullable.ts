import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeStreetAndCityToBeNonNullable1737497246406
  implements MigrationInterface
{
  name = 'ChangeStreetAndCityToBeNonNullable1737497246406';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "street" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "city" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "city" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "street" DROP NOT NULL`,
    );
  }
}
