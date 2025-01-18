import { MigrationInterface, QueryRunner } from 'typeorm';

export class Sync1737187991406 implements MigrationInterface {
  name = 'Sync1737187991406';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_0b5e7f8373a7b4e81e2827fe3f4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_b2b86a5eb163ca8d28fc9fe81ff"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0b5e7f8373a7b4e81e2827fe3f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b2b86a5eb163ca8d28fc9fe81f"`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "latitude"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "longitude"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "pictureUrl"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "mobileNumber"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "workingHours"`);
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_5a631aa4216712fb1927182611e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_b2b86a5eb163ca8d28fc9fe81ff" PRIMARY KEY ("workingHoursId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP COLUMN "branchesId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_b2b86a5eb163ca8d28fc9fe81ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP COLUMN "workingHoursId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "services" ADD "averageDuration" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "countryCode" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "phoneNumber" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD "branch_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_0c6468f56362c6a8436840ce7f5" PRIMARY KEY ("branch_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD "working_hour_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_0c6468f56362c6a8436840ce7f5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_d31188fa609fdfde76ba73bd5ee" PRIMARY KEY ("branch_id", "working_hour_id")`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "rate"`);
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "rate" numeric NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "service_name_UNIQUE" ON "services" ("name") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0c6468f56362c6a8436840ce7f" ON "branches_working_hours" ("branch_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_dca6eebf18ed0e80a4f01e06ac" ON "branches_working_hours" ("working_hour_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_0c6468f56362c6a8436840ce7f5" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_dca6eebf18ed0e80a4f01e06ac2" FOREIGN KEY ("working_hour_id") REFERENCES "working_hours"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_dca6eebf18ed0e80a4f01e06ac2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "FK_0c6468f56362c6a8436840ce7f5"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_dca6eebf18ed0e80a4f01e06ac"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0c6468f56362c6a8436840ce7f"`,
    );
    await queryRunner.query(`DROP INDEX "public"."service_name_UNIQUE"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "rate"`);
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "rate" character varying NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_d31188fa609fdfde76ba73bd5ee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_0c6468f56362c6a8436840ce7f5" PRIMARY KEY ("branch_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP COLUMN "working_hour_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_0c6468f56362c6a8436840ce7f5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP COLUMN "branch_id"`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "phoneNumber"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "countryCode"`);
    await queryRunner.query(
      `ALTER TABLE "services" DROP COLUMN "averageDuration"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD "workingHoursId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_b2b86a5eb163ca8d28fc9fe81ff" PRIMARY KEY ("workingHoursId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD "branchesId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" DROP CONSTRAINT "PK_b2b86a5eb163ca8d28fc9fe81ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "PK_5a631aa4216712fb1927182611e" PRIMARY KEY ("branchesId", "workingHoursId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "workingHours" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "mobileNumber" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "pictureUrl" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "longitude" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "latitude" character varying NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b2b86a5eb163ca8d28fc9fe81f" ON "branches_working_hours" ("workingHoursId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0b5e7f8373a7b4e81e2827fe3f" ON "branches_working_hours" ("branchesId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_b2b86a5eb163ca8d28fc9fe81ff" FOREIGN KEY ("workingHoursId") REFERENCES "working_hours"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_working_hours" ADD CONSTRAINT "FK_0b5e7f8373a7b4e81e2827fe3f4" FOREIGN KEY ("branchesId") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }
}
