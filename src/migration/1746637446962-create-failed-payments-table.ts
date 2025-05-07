import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFailedPaymentsTable1746637446962
  implements MigrationInterface
{
  name = 'CreateFailedPaymentsTable1746637446962';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."failed_payments_error_code_enum" AS ENUM('MF001', 'MF002', 'MF003', 'MF004', 'MF005', 'MF006', 'MF007', 'MF008', 'MF009', 'MF020')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."failed_payments_payment_method_id_enum" AS ENUM('7', '6', '1', '11', '2', '14', '8', '9', '20', '3', '25', '32', '5')`,
    );
    await queryRunner.query(
      `CREATE TABLE "failed_payments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "error_code" "public"."failed_payments_error_code_enum", "invoice_id" character varying NOT NULL, "payment_method_id" "public"."failed_payments_payment_method_id_enum" NOT NULL, "last_four" character varying, "user_id" uuid, CONSTRAINT "UQ_e72aa254fae1ec56319f36e1880" UNIQUE ("user_id", "invoice_id", "error_code"), CONSTRAINT "PK_857c6d6a9674897ea1e807e2f6d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ALTER COLUMN "last_four" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "failed_payments" ADD CONSTRAINT "FK_f59bfffc57bbacceb0ebc47a57a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "failed_payments" DROP CONSTRAINT "FK_f59bfffc57bbacceb0ebc47a57a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ALTER COLUMN "last_four" SET NOT NULL`,
    );
    await queryRunner.query(`DROP TABLE "failed_payments"`);
    await queryRunner.query(
      `DROP TYPE "public"."failed_payments_payment_method_id_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."failed_payments_error_code_enum"`,
    );
  }
}
