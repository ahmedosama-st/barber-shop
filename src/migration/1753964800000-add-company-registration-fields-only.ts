import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyRegistrationFieldsOnly1753964800000
  implements MigrationInterface
{
  name = 'AddCompanyRegistrationFieldsOnly1753964800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "company_name" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "commercial_registration_number" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "shops" ADD "iban" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "iban"`);
    await queryRunner.query(
      `ALTER TABLE "shops" DROP COLUMN "commercial_registration_number"`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "company_name"`);
  }
}
