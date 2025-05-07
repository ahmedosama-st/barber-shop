import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditsTable1746627380787 implements MigrationInterface {
  name = 'CreateAuditsTable1746627380787';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."audits_payment_method_id_enum" AS ENUM('7', '6', '1', '11', '2', '14', '8', '9', '20', '3', '25', '32', '5')`,
    );
    await queryRunner.query(
      `CREATE TABLE "audits" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "invoice_id" character varying NOT NULL, "amount" integer NOT NULL, "payment_method_id" "public"."audits_payment_method_id_enum" NOT NULL, "last_four" character varying NOT NULL, "booking_id" uuid, "customer_id" uuid, "barber_id" uuid, "branch_id" uuid, CONSTRAINT "UQ_161755dc02c6ab5b3ddd25de427" UNIQUE ("booking_id", "invoice_id"), CONSTRAINT "REL_4688a7c19381a4dcd106bafbd8" UNIQUE ("booking_id"), CONSTRAINT "PK_b2d7a2089999197dc7024820f28" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ADD CONSTRAINT "FK_4688a7c19381a4dcd106bafbd8f" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ADD CONSTRAINT "FK_236a383b1007cf64f0c8c7f6534" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ADD CONSTRAINT "FK_35cf5c459174ae88babbac2f532" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" ADD CONSTRAINT "FK_73a5106b478e04ce2eca09640b5" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "audits" DROP CONSTRAINT "FK_73a5106b478e04ce2eca09640b5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" DROP CONSTRAINT "FK_35cf5c459174ae88babbac2f532"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" DROP CONSTRAINT "FK_236a383b1007cf64f0c8c7f6534"`,
    );
    await queryRunner.query(
      `ALTER TABLE "audits" DROP CONSTRAINT "FK_4688a7c19381a4dcd106bafbd8f"`,
    );
    await queryRunner.query(`DROP TABLE "audits"`);
    await queryRunner.query(
      `DROP TYPE "public"."audits_payment_method_id_enum"`,
    );
  }
}
