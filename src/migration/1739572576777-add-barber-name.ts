import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBarberName1739572576777 implements MigrationInterface {
  name = 'AddBarberName1739572576777';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD "name" character varying NOT NULL DEFAULT 'John doe'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "barbers" DROP COLUMN "name"`);
  }
}
