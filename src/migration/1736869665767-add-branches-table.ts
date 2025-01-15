import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBranchesTable1736869665767 implements MigrationInterface {
  name = 'AddBranchesTable1736869665767';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "branches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "latitude" numeric NOT NULL, "longitude" numeric NOT NULL, "thumbnailUrl" character varying, "shopId" uuid, CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."working_hours_day_enum" AS ENUM('SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY')`,
    );
    await queryRunner.query(
      `CREATE TABLE "working_hours" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "day" "public"."working_hours_day_enum" NOT NULL, "startTime" character varying, "endTime" character varying, CONSTRAINT "PK_5f84d2fa3953367fe9d704d8df6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "branches_working_hours" ("branchesId" uuid NOT NULL, "workingHoursId" uuid NOT NULL, CONSTRAINT "PK_5a631aa4216712fb1927182611e" PRIMARY KEY ("branchesId", "workingHoursId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0b5e7f8373a7b4e81e2827fe3f" ON "branches_working_hours" ("branchesId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b2b86a5eb163ca8d28fc9fe81f" ON "branches_working_hours" ("workingHoursId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "branches_services" ("branchesId" uuid NOT NULL, "servicesId" uuid NOT NULL, CONSTRAINT "PK_b841bd55fc9dcbae58ac249fe38" PRIMARY KEY ("branchesId", "servicesId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f87665e15a1613e9fb4785139c" ON "branches_services" ("branchesId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d07dc1d7736df0a2eb06ba25fb" ON "branches_services" ("servicesId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_355a4d00e13009dfac84892505b" FOREIGN KEY ("shopId") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_0b5e7f8373a7b4e81e2827fe3f4" FOREIGN KEY ("branchesId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_b2b86a5eb163ca8d28fc9fe81ff" FOREIGN KEY ("workingHoursId") REFERENCES "working_hours"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_f87665e15a1613e9fb4785139c4" FOREIGN KEY ("branchesId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_d07dc1d7736df0a2eb06ba25fba" FOREIGN KEY ("servicesId") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_d07dc1d7736df0a2eb06ba25fba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_f87665e15a1613e9fb4785139c4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_b2b86a5eb163ca8d28fc9fe81ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_0b5e7f8373a7b4e81e2827fe3f4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_355a4d00e13009dfac84892505b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d07dc1d7736df0a2eb06ba25fb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f87665e15a1613e9fb4785139c"`,
    );
    await queryRunner.query(`DROP TABLE "branches_services"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b2b86a5eb163ca8d28fc9fe81f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0b5e7f8373a7b4e81e2827fe3f"`,
    );
    await queryRunner.query(`DROP TABLE "branches_working_hours"`);
    await queryRunner.query(`DROP TABLE "working_hours"`);
    await queryRunner.query(`DROP TYPE "public"."working_hours_day_enum"`);
    await queryRunner.query(`DROP TABLE "branches"`);
  }
}
