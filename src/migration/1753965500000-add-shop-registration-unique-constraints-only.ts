import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddShopRegistrationUniqueConstraintsOnly1753965500000
  implements MigrationInterface
{
  name = 'AddShopRegistrationUniqueConstraintsOnly1753965500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX "shop_commercial_registration_number_UNIQUE" ON "shops" ("commercial_registration_number") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "shop_iban_UNIQUE" ON "shops" ("iban") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."shop_iban_UNIQUE"`);
    await queryRunner.query(
      `DROP INDEX "public"."shop_commercial_registration_number_UNIQUE"`,
    );
  }
}
