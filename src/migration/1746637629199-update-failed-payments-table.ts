import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateFailedPaymentsTable1746637629199
  implements MigrationInterface
{
  name = 'UpdateFailedPaymentsTable1746637629199';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "failed_payments" DROP CONSTRAINT "UQ_e72aa254fae1ec56319f36e1880"`,
    );
    await queryRunner.query(
      `ALTER TABLE "failed_payments" ALTER COLUMN "error_code" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "failed_payments" ADD CONSTRAINT "UQ_e72aa254fae1ec56319f36e1880" UNIQUE ("user_id", "invoice_id", "error_code")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "failed_payments" DROP CONSTRAINT "UQ_e72aa254fae1ec56319f36e1880"`,
    );
    await queryRunner.query(
      `ALTER TABLE "failed_payments" ALTER COLUMN "error_code" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "failed_payments" ADD CONSTRAINT "UQ_e72aa254fae1ec56319f36e1880" UNIQUE ("error_code", "invoice_id", "user_id")`,
    );
  }
}
